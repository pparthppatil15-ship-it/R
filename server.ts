import 'dotenv/config';
import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Shared Gemini client — server-side only with required User-Agent header.
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface CitationSource {
  url: string;
  title?: string;
}

function extractUrlCitations(interaction: {
  steps?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      annotations?: Array<{ type?: string; url?: string; title?: string }>;
    }>;
  }>;
}): CitationSource[] {
  const seen = new Set<string>();
  const sources: CitationSource[] = [];
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
              if (ann.url.startsWith('https://') || ann.url.startsWith('http://')) {
                seen.add(ann.url);
                sources.push({ url: ann.url, title: ann.title });
              }
            }
          }
        }
      }
    }
  }
  return sources.slice(0, 10);
}

function safeString(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function parseJsonLoose<T>(raw: string): T | null {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(candidate.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Basic security headers appropriate for iframe embedding
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health & integration availability endpoint (never exposes secrets)
  app.get('/api/health', (_req: Request, res: Response) => {
    const geminiKey = process.env.GEMINI_API_KEY;
    const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
    res.json({
      ok: true,
      geminiConfigured: Boolean(geminiKey && geminiKey !== 'MY_GEMINI_API_KEY'),
      mapsConfigured: Boolean(mapsKey && mapsKey.trim().length > 0),
    });
  });

  // In-memory cache for Wikimedia place photos to stay fast and respectful
  const photoCache = new Map<string, { url: string | null; attribution?: string; expiresAt: number }>();

  // Safe place photo lookup strictly via Wikipedia REST summary & MediaWiki search API
  app.get('/api/place-photo', async (req: Request, res: Response) => {
    const q = safeString(req.query?.q, 120);
    if (!q || q.length < 2) {
      res.status(400).json({ url: null, error: 'Query is required.' });
      return;
    }

    const cacheKey = q.toLowerCase();
    const cached = photoCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json({ url: cached.url, attribution: cached.attribution });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    try {
      const searchUrl = new URL('https://en.wikipedia.org/w/api.php');
      searchUrl.searchParams.set('action', 'query');
      searchUrl.searchParams.set('generator', 'search');
      searchUrl.searchParams.set('gsrsearch', q);
      searchUrl.searchParams.set('gsrlimit', '1');
      searchUrl.searchParams.set('prop', 'pageimages|info');
      searchUrl.searchParams.set('piprop', 'thumbnail');
      searchUrl.searchParams.set('pithumbsize', '900');
      searchUrl.searchParams.set('inprop', 'url');
      searchUrl.searchParams.set('format', 'json');
      searchUrl.searchParams.set('origin', '*');

      const apiRes = await fetch(searchUrl.toString(), {
        signal: controller.signal,
        headers: { 'User-Agent': 'TRAVELVERSE/2.0 (travel discovery app)' },
      });

      if (!apiRes.ok) {
        photoCache.set(cacheKey, { url: null, expiresAt: Date.now() + 60 * 60 * 1000 });
        res.json({ url: null });
        return;
      }

      const data = (await apiRes.json()) as {
        query?: {
          pages?: Record<
            string,
            { thumbnail?: { source?: string }; fullurl?: string; title?: string }
          >;
        };
      };

      const pages = Object.values(data.query?.pages ?? {});
      const rawUrl = pages[0]?.thumbnail?.source;
      const pageUrl = pages[0]?.fullurl;

      // Strict allowlist verification: only HTTPS Wikimedia image CDN URLs
      let verifiedUrl: string | null = null;
      if (rawUrl) {
        try {
          const parsed = new URL(rawUrl);
          if (parsed.protocol === 'https:' && parsed.hostname.endsWith('wikimedia.org')) {
            verifiedUrl = parsed.toString();
          }
        } catch {
          verifiedUrl = null;
        }
      }

      const attribution = pages[0]?.title
        ? `Wikimedia Commons / Wikipedia · ${pages[0].title}`
        : undefined;

      photoCache.set(cacheKey, {
        url: verifiedUrl,
        attribution,
        expiresAt: Date.now() + 6 * 60 * 60 * 1000,
      });

      res.json({ url: verifiedUrl, attribution, pageUrl });
    } catch {
      res.json({ url: null });
    } finally {
      clearTimeout(timer);
    }
  });

  // AI Travel Assistant (stateless multi-turn with Google Search grounding)
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API is not configured yet. Please check Settings > Secrets to attach GEMINI_API_KEY.',
      });
      return;
    }

    const message = safeString(req.body?.message, 1500);
    const context = safeString(req.body?.context, 400);
    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

    if (!message) {
      res.status(400).json({ error: 'Please enter a travel question.' });
      return;
    }

    const historyText = rawHistory
      .filter((h: unknown) => h && typeof h === 'object')
      .map((h: { role?: unknown; text?: unknown }) => {
        const role = h.role === 'assistant' ? 'Assistant' : 'Traveler';
        return `${role}: ${safeString(h.text, 600)}`;
      })
      .join('\n');

    const prompt = [
      historyText ? `Recent conversation:\n${historyText}` : '',
      context ? `Current page context: ${context}` : '',
      `Traveler question: ${message}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are the TRAVELVERSE AI Travel Assistant ("Explore Beyond Boundaries"). Help travelers discover any city, country, state, natural landmark, historical site, or hidden gem worldwide and across India. ' +
          'When asked about a city, recommend 5 notable places with brief factual descriptions. ' +
          'Clearly distinguish verified web-grounded facts from general planning suggestions. ' +
          'NEVER invent live weather forecasts, real-time ticket prices, confirmed hotel availability, or live transit schedules — advise travelers to verify with official sources. ' +
          'Always include brief practical safety notes when relevant (weather, altitude, road conditions, regulations). Keep responses clear, well-structured in Markdown, concise, and practical.',
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const text = interaction.output_text?.trim() ?? '';
      const sources = extractUrlCitations(interaction);

      if (!text) {
        res.status(502).json({ error: 'No response text was returned by the assistant. Please try again.' });
        return;
      }

      res.json({
        text,
        sources,
        grounded: sources.length > 0,
        updatedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Gemini API.';
      const status = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') ? 429 : 500;
      res.status(status).json({
        error:
          status === 429
            ? 'AI request quota reached temporarily. Please wait a moment and try again.'
            : 'Unable to generate travel guidance right now. Please check your connection or API key in Settings > Secrets.',
      });
    }
  });

  // In-memory cache for structured city guides (12h TTL, bounded to 300 entries)
  const cityGuideCache = new Map<
    string,
    { guide: Record<string, unknown>; sources: Array<{ url: string; title?: string }>; grounded: boolean; fetchedAt: string; expiresAt: number }
  >();

  // Live Web-Grounded City / Country Explorer (works for any city worldwide!)
  app.post('/api/ai/city-guide', async (req: Request, res: Response) => {
    const query = safeString(req.body?.query, 160);
    if (!query) {
      res.status(400).json({ error: 'Please provide a city, state, or country name.' });
      return;
    }

    const cacheKey = query.toLowerCase().replace(/\s+/g, ' ').trim();
    const cached = cityGuideCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json({
        guide: cached.guide,
        sources: cached.sources,
        grounded: cached.grounded,
        fetchedAt: cached.fetchedAt,
        cached: true,
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API is not configured. Check Settings > Secrets for GEMINI_API_KEY.',
      });
      return;
    }

    const prompt = `Search the web for reliable travel facts about "${query}" and return ONLY a valid JSON object matching this exact structure (no markdown commentary outside JSON):
{
  "name": "Official city or place name",
  "country": "Country name",
  "stateOrRegion": "State, province, or region",
  "continent": "One of: Asia, Europe, Africa, North America, South America, Oceania",
  "isIndia": true or false,
  "lat": numeric latitude,
  "lng": numeric longitude,
  "summary": "2-3 crisp factual sentences introducing this destination.",
  "bestSeason": "General typical season window (note it is general guidance)",
  "recommendedAttractions": [
    { "name": "...", "type": "short category", "description": "1-2 factual sentences", "highlight": "why travelers visit" }
  ],
  "natureSpots": [
    { "name": "...", "type": "short category", "description": "1-2 factual sentences" }
  ],
  "historicalSpots": [
    { "name": "...", "type": "short category", "description": "1-2 factual sentences" }
  ],
  "localFood": ["dish 1", "dish 2", "dish 3", "dish 4"],
  "cultureNotes": "2 sentences on local culture and etiquette",
  "travelTips": ["practical tip 1", "practical tip 2", "practical tip 3"],
  "safety": {
    "level": "green | yellow | orange | red",
    "summary": "Brief travel condition overview from official/reliable advisories",
    "warnings": ["specific caution 1", "specific caution 2", "specific caution 3"],
    "emergencyInfo": "General local emergency number(s) if reliably known",
    "sourceLabel": "Name of official or web source",
    "lastUpdated": "${new Date().toISOString().slice(0, 10)}"
  }
}
Provide 5 recommendedAttractions, up to 5 natureSpots, and up to 5 historicalSpots. NEVER invent ratings, ticket prices, live opening hours, or fake statistics. If current safety advisories are unavailable, set level to "yellow" and summary to "Current safety information not verified. Check official local advisories before travelling."`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are a factual travel researcher using Google Search grounding. Return strictly valid JSON with accurate real-world geography and destinations. Never invent ratings, prices, opening hours, or fake rankings.',
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const raw = interaction.output_text ?? '';
      const parsed = parseJsonLoose<Record<string, unknown>>(raw);
      const sources = extractUrlCitations(interaction);

      if (!parsed || typeof parsed.name !== 'string') {
        res.status(502).json({
          error: 'Could not parse structured destination guide from web search. Try searching a more specific city name.',
        });
        return;
      }

      const payload = {
        guide: parsed,
        sources,
        grounded: sources.length > 0,
        fetchedAt: new Date().toISOString(),
      };

      if (cityGuideCache.size >= 300) {
        const oldestKey = cityGuideCache.keys().next().value;
        if (oldestKey) cityGuideCache.delete(oldestKey);
      }
      cityGuideCache.set(cacheKey, {
        ...payload,
        expiresAt: Date.now() + 12 * 60 * 60 * 1000,
      });

      res.json(payload);
    } catch {
      res.status(500).json({
        error: 'Unable to fetch web-grounded destination data right now. Please try again shortly.',
      });
    }
  });

  // Live Safety & Travel Conditions Lookup
  app.post('/api/ai/safety', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API is not configured. Check Settings > Secrets for GEMINI_API_KEY.',
      });
      return;
    }

    const destination = safeString(req.body?.destination, 160);
    if (!destination) {
      res.status(400).json({ error: 'Destination is required.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Search official government travel advisories and reliable safety information for "${destination}". Return ONLY valid JSON:
{
  "level": "green | yellow | orange | red",
  "summary": "Brief objective summary of current known advisories or hazards.",
  "categories": [
    { "area": "Weather & Climate", "note": "..." },
    { "area": "Terrain / Water / Altitude", "note": "..." },
    { "area": "Roads & Access", "note": "..." },
    { "area": "Local Regulations & Wildlife", "note": "..." }
  ],
  "emergencyInfo": "Known emergency number(s) or advise checking local authorities.",
  "sourceName": "Primary official or web source cited",
  "verified": true or false,
  "lastUpdated": "${new Date().toISOString().slice(0, 10)}"
}
Never label any destination as completely safe. If current advisory information is unavailable or uncertain, set verified to false and summary to "Current safety information not verified. Check official local advisories before travelling."`,
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const parsed = parseJsonLoose<Record<string, unknown>>(interaction.output_text ?? '');
      const sources = extractUrlCitations(interaction);

      if (!parsed) {
        res.status(502).json({
          error: 'Safety details could not be parsed. Please consult official local advisories.',
        });
        return;
      }

      res.json({ safety: parsed, sources, fetchedAt: new Date().toISOString() });
    } catch {
      res.status(500).json({
        error: 'Unable to verify current safety advisories right now.',
      });
    }
  });

  // Gemini Trip Planner (structured JSON schema via response_format)
  app.post('/api/ai/plan-trip', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API is not configured. Check Settings > Secrets for GEMINI_API_KEY.',
      });
      return;
    }

    const origin = safeString(req.body?.origin, 120);
    const destination = safeString(req.body?.destination, 120);
    const startDate = safeString(req.body?.startDate, 40);
    const days = Math.min(14, Math.max(1, Number(req.body?.days) || 3));
    const travellers = Math.min(20, Math.max(1, Number(req.body?.travellers) || 2));
    const budget = safeString(req.body?.budget, 60) || 'Moderate';
    const preferences = Array.isArray(req.body?.preferences)
      ? req.body.preferences.slice(0, 8).map((p: unknown) => safeString(p, 40)).filter(Boolean)
      : [];

    if (!destination) {
      res.status(400).json({ error: 'Please specify a destination.' });
      return;
    }

    const prompt = `Create a thoughtful, realistic ${days}-day travel itinerary.
Starting city: ${origin || 'Not specified'}
Destination: ${destination}
Start date: ${startDate || 'Flexible'}
Travellers: ${travellers}
Budget tier: ${budget}
Preferences: ${preferences.length ? preferences.join(', ') : 'Balanced sightseeing, nature, and culture'}

Important rules:
- Use real, well-known attractions and natural/cultural areas in ${destination}.
- Order stops logically by proximity so the day is comfortable and not rushed.
- Include rest breaks and realistic pacing notes (without inventing exact live transit timetables).
- Do NOT invent confirmed hotel bookings, flight numbers, or exact real-time ticket prices.
- Include practical travel precautions and a clear disclaimer.`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are an experienced international trip planner. Produce practical, paced day-by-day itineraries. Never fabricate confirmed bookings, real-time prices, or live transit schedules.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              overview: { type: 'string' },
              bestApproach: { type: 'string' },
              days: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    dayNumber: { type: 'integer' },
                    theme: { type: 'string' },
                    stops: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          timeSlot: { type: 'string' },
                          place: { type: 'string' },
                          category: { type: 'string' },
                          notes: { type: 'string' },
                          estimatedTravel: { type: 'string' },
                        },
                        required: ['timeSlot', 'place', 'category', 'notes', 'estimatedTravel'],
                      },
                    },
                    restBreak: { type: 'string' },
                  },
                  required: ['dayNumber', 'theme', 'stops', 'restBreak'],
                },
              },
              precautions: {
                type: 'array',
                items: { type: 'string' },
              },
              disclaimer: { type: 'string' },
            },
            required: ['title', 'overview', 'bestApproach', 'days', 'precautions', 'disclaimer'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'Itinerary could not be generated. Please try again.' });
        return;
      }

      const plan = JSON.parse(raw);
      res.json({ plan, generatedAt: new Date().toISOString() });
    } catch {
      res.status(500).json({
        error: 'Unable to generate itinerary right now. Please try again in a moment.',
      });
    }
  });

  // Nearby Places via Gemini Google Maps Grounding (separate from JSON response_format!)
  app.post('/api/ai/nearby-places', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API is not configured. Check Settings > Secrets for GEMINI_API_KEY.',
      });
      return;
    }

    const lat = Number(req.body?.lat);
    const lng = Number(req.body?.lng);
    const query = safeString(req.body?.query, 160) || 'notable tourist attractions, parks, viewpoints, and cultural landmarks nearby';

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: 'Valid latitude and longitude are required.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Find real ${query} near coordinates (${lat.toFixed(4)}, ${lng.toFixed(4)}). Provide a concise, helpful list with brief factual descriptions.`,
        tools: [
          {
            type: 'google_maps',
            latitude: lat,
            longitude: lng,
          },
        ],
        store: false,
      });

      // Extract grounded place links and review snippets from google_maps_result & annotations
      const placesByUrl = new Map<
        string,
        { name?: string; url: string; reviewSnippets?: unknown[] }
      >();

      const steps = (interaction.steps ?? []) as Array<{
        type?: string;
        result?: Array<{
          places?: Array<{ name?: string; url?: string; review_snippets?: unknown[] }>;
        }>;
        content?: Array<{
          type?: string;
          annotations?: Array<{
            type?: string;
            url?: string;
            name?: string;
            title?: string;
            review_snippets?: unknown[];
          }>;
        }>;
      }>;

      for (const step of steps) {
        if (step.type === 'google_maps_result') {
          for (const resultItem of step.result ?? []) {
            for (const place of resultItem.places ?? []) {
              if (place.url && (place.url.startsWith('https://') || place.url.startsWith('http://'))) {
                placesByUrl.set(place.url, {
                  name: place.name,
                  url: place.url,
                  reviewSnippets: place.review_snippets,
                });
              }
            }
          }
        } else if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (
                  ann.type === 'place_citation' &&
                  ann.url &&
                  !placesByUrl.has(ann.url) &&
                  (ann.url.startsWith('https://') || ann.url.startsWith('http://'))
                ) {
                  placesByUrl.set(ann.url, {
                    name: ann.name,
                    url: ann.url,
                    reviewSnippets: ann.review_snippets,
                  });
                } else if (
                  ann.type === 'url_citation' &&
                  ann.url &&
                  !placesByUrl.has(ann.url) &&
                  (ann.url.startsWith('https://') || ann.url.startsWith('http://'))
                ) {
                  placesByUrl.set(ann.url, {
                    name: ann.title,
                    url: ann.url,
                  });
                }
              }
            }
          }
        }
      }

      res.json({
        text: interaction.output_text ?? '',
        places: Array.from(placesByUrl.values()).slice(0, 12),
        fetchedAt: new Date().toISOString(),
      });
    } catch {
      res.status(500).json({
        error: 'Unable to load nearby grounded places right now. Try searching a city directly.',
      });
    }
  });

  // ── Live Global Search: Millions of Cities, Towns & Places (Nominatim) ──
  const worldSearchCache = new Map<string, { items: unknown[]; expiresAt: number }>();

  app.get('/api/world-search', async (req: Request, res: Response) => {
    const q = safeString(req.query?.q, 120);
    if (q.length < 2) {
      res.json({ items: [] });
      return;
    }

    const cacheKey = q.toLowerCase();
    const cached = worldSearchCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json({ items: cached.items });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const url = new URL('https://nominatim.openstreetmap.org/search');
      url.searchParams.set('q', q);
      url.searchParams.set('format', 'jsonv2');
      url.searchParams.set('addressdetails', '1');
      url.searchParams.set('limit', '10');

      const upstream = await fetch(url.toString(), {
        signal: controller.signal,
        headers: {
          'User-Agent': 'TRAVELVERSE/2.5 (travel discovery app)',
          Accept: 'application/json',
        },
      });
      if (!upstream.ok) {
        res.json({ items: [] });
        return;
      }

      const raw = (await upstream.json()) as Array<{
        place_id?: number;
        name?: string;
        display_name?: string;
        category?: string;
        type?: string;
        lat?: string;
        lon?: string;
        address?: {
          country?: string;
          state?: string;
          city?: string;
          town?: string;
          village?: string;
        };
      }>;

      const items = (Array.isArray(raw) ? raw : [])
        .map((r) => {
          const lat = Number(r.lat);
          const lng = Number(r.lon);
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
          const country = r.address?.country || '';
          // Exclude Antarctica per app policy
          if (country.toLowerCase() === 'antarctica' || lat < -60) return null;
          const name =
            r.name ||
            r.address?.city ||
            r.address?.town ||
            r.address?.village ||
            String(r.display_name || '').split(',')[0].trim();
          if (!name) return null;
          return {
            id: `osm-${r.place_id ?? `${lat.toFixed(3)}-${lng.toFixed(3)}`}`,
            name: name.slice(0, 100),
            displayName: String(r.display_name || name).slice(0, 220),
            country: country.slice(0, 80) || 'Worldwide',
            state: r.address?.state?.slice(0, 80),
            category: String(r.category || 'place').slice(0, 40),
            type: String(r.type || 'destination').slice(0, 40),
            lat,
            lng,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      worldSearchCache.set(cacheKey, { items, expiresAt: Date.now() + 60 * 60 * 1000 });
      res.json({ items });
    } catch {
      res.json({ items: [] });
    } finally {
      clearTimeout(timer);
    }
  });

  // ── Live Nearby Tourist Places via OpenStreetMap Overpass API ───────────
  app.get('/api/nearby-osm', async (req: Request, res: Response) => {
    const lat = Number(req.query?.lat);
    const lng = Number(req.query?.lng);
    const radiusRaw = Number(req.query?.radius || 12000);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -60 || lat > 85 || lng < -180 || lng > 180) {
      res.status(400).json({ items: [], error: 'Valid coordinates are required.' });
      return;
    }
    const radius = Math.max(1000, Math.min(30000, Math.round(radiusRaw)));

    const overpassQuery = `[out:json][timeout:10];(node["tourism"~"attraction|museum|viewpoint|zoo|theme_park|gallery"](around:${radius},${lat},${lng});node["historic"~"monument|castle|fort|ruins|memorial"](around:${radius},${lat},${lng});node["leisure"="park"](around:${radius},${lat},${lng}););out 30;`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const upstream = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'TRAVELVERSE/2.5 (travel discovery app)',
        },
        body: `data=${encodeURIComponent(overpassQuery)}`,
      });
      if (!upstream.ok) {
        res.json({ items: [] });
        return;
      }
      const data = (await upstream.json()) as {
        elements?: Array<{
          id?: number;
          lat?: number;
          lon?: number;
          tags?: Record<string, string>;
        }>;
      };

      const toRad = (d: number) => (d * Math.PI) / 180;
      const distKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
        return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
      };

      const seen = new Set<string>();
      const items = (data.elements ?? [])
        .map((el) => {
          const name = el.tags?.name?.trim();
          if (!name || typeof el.lat !== 'number' || typeof el.lon !== 'number') return null;
          const norm = name.toLowerCase();
          if (seen.has(norm)) return null;
          seen.add(norm);
          const category =
            el.tags?.tourism || el.tags?.historic || el.tags?.leisure || 'attraction';
          return {
            id: `ov-${el.id ?? norm}`,
            name: name.slice(0, 100),
            category: category.replace(/_/g, ' '),
            lat: el.lat,
            lng: el.lon,
            distanceKm: distKm(lat, lng, el.lat, el.lon),
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 20);

      res.json({ items });
    } catch {
      res.json({ items: [] });
    } finally {
      clearTimeout(timer);
    }
  });

  // ── Maker-Only Website Password & Lock (Server-Side Scrypt + Bearer HMAC) ──
  const MAKER_EMAIL = (process.env.MAKER_EMAIL || 'pparthppatil15@gmail.com').trim().toLowerCase();
  const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
  const ADMIN_STATE_PATH = path.resolve('/tmp', 'travelverse-maker-state.json');

  interface StoredMakerState {
    saltHex?: string;
    hashHex?: string;
    claimedByEmail?: string;
    siteLocked: boolean;
    updatedAt: string;
  }

  function loadMakerState(): StoredMakerState {
    try {
      if (fs.existsSync(ADMIN_STATE_PATH)) {
        const parsed = JSON.parse(fs.readFileSync(ADMIN_STATE_PATH, 'utf8')) as StoredMakerState;
        return {
          ...parsed,
          siteLocked: Boolean(parsed.siteLocked),
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    } catch {
      // fall through to clean default
    }
    return { siteLocked: false, updatedAt: new Date().toISOString() };
  }

  function saveMakerState(state: StoredMakerState): void {
    try {
      fs.writeFileSync(ADMIN_STATE_PATH, JSON.stringify(state), { mode: 0o600 });
    } catch {
      // ignore if filesystem is read-only
    }
  }

  function hashPasscode(passcode: string, saltHex: string): string {
    return crypto.scryptSync(passcode, Buffer.from(saltHex, 'hex'), 64).toString('hex');
  }

  function safeEqualHex(a: string, b: string): boolean {
    const ba = Buffer.from(a, 'hex');
    const bb = Buffer.from(b, 'hex');
    if (ba.length !== bb.length) return false;
    return crypto.timingSafeEqual(ba, bb);
  }

  function verifyMakerPasscode(candidate: string): { ok: boolean; source: 'env' | 'claimed' | 'unset' } {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      const envDigest = crypto.createHash('sha256').update(envPass).digest('hex');
      const candDigest = crypto.createHash('sha256').update(candidate).digest('hex');
      return { ok: safeEqualHex(envDigest, candDigest), source: 'env' };
    }
    const state = loadMakerState();
    if (state.saltHex && state.hashHex) {
      const candHash = hashPasscode(candidate, state.saltHex);
      return { ok: safeEqualHex(candHash, state.hashHex), source: 'claimed' };
    }
    return { ok: false, source: 'unset' };
  }

  function signSessionToken(role: 'maker' | 'visitor'): string {
    const payload = Buffer.from(
      JSON.stringify({ role, exp: Date.now() + 12 * 60 * 60 * 1000 })
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  }

  function verifySessionToken(req: Request, requiredRole: 'maker' | 'visitor'): boolean {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const [payloadB64, sigB64] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(payloadB64)
      .digest('base64url');
    const a = Buffer.from(sigB64);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
    try {
      const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
        role?: string;
        exp?: number;
      };
      if (!parsed.exp || parsed.exp < Date.now()) return false;
      if (requiredRole === 'maker') return parsed.role === 'maker';
      return parsed.role === 'maker' || parsed.role === 'visitor';
    } catch {
      return false;
    }
  }

  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envPassSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const state = loadMakerState();
    const claimed = Boolean(state.saltHex && state.hashHex);
    res.json({
      configured: envPassSet || claimed,
      source: envPassSet ? 'env' : claimed ? 'claimed' : 'unset',
      siteLocked: Boolean(state.siteLocked && (envPassSet || claimed)),
      makerEmail: MAKER_EMAIL,
    });
  });

  // One-time claim/setup for the Maker ONLY when ADMIN_PASSCODE env var is unset
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (process.env.ADMIN_PASSCODE?.trim()) {
      res.status(409).json({
        error: 'Maker passcode is already managed via server environment secret (ADMIN_PASSCODE).',
      });
      return;
    }
    const existingState = loadMakerState();
    if (existingState.saltHex && existingState.hashHex) {
      res.status(409).json({
        error: 'Maker password has already been claimed and locked. Only the maker can unlock or rotate it via Secrets.',
      });
      return;
    }

    const passcode = safeString(req.body?.passcode, 128);
    const email = safeString(req.body?.email, 160).toLowerCase();
    if (email !== MAKER_EMAIL) {
      res.status(403).json({
        error: `Only the verified maker account (${MAKER_EMAIL}) can create the website password.`,
      });
      return;
    }
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Choose a strong password of at least 8 characters.' });
      return;
    }

    const saltHex = crypto.randomBytes(16).toString('hex');
    const hashHex = hashPasscode(passcode, saltHex);
    saveMakerState({
      saltHex,
      hashHex,
      claimedByEmail: email,
      siteLocked: Boolean(req.body?.enableLockImmediately),
      updatedAt: new Date().toISOString(),
    });

    const token = signSessionToken('maker');
    res.json({
      ok: true,
      token,
      siteLocked: Boolean(req.body?.enableLockImmediately),
    });
  });

  app.post('/api/admin/verify', (req: Request, res: Response) => {
    const passcode = safeString(req.body?.passcode, 128);
    if (!passcode) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }
    const result = verifyMakerPasscode(passcode);
    if (result.source === 'unset') {
      res.status(409).json({ error: 'Maker password has not been set up yet.' });
      return;
    }
    if (!result.ok) {
      res.status(401).json({ error: 'Incorrect maker password.' });
      return;
    }
    const state = loadMakerState();
    res.json({
      ok: true,
      token: signSessionToken('maker'),
      siteLocked: state.siteLocked,
    });
  });

  app.post('/api/admin/unlock', (req: Request, res: Response) => {
    const passcode = safeString(req.body?.passcode, 128);
    const result = verifyMakerPasscode(passcode);
    if (!result.ok) {
      res.status(401).json({ error: 'Incorrect website password.' });
      return;
    }
    res.json({ ok: true, token: signSessionToken('visitor') });
  });

  app.post('/api/admin/lock', (req: Request, res: Response) => {
    if (!verifySessionToken(req, 'maker')) {
      res.status(401).json({ error: 'Maker authentication required.' });
      return;
    }
    const siteLocked = Boolean(req.body?.siteLocked);
    const state = loadMakerState();
    const updated: StoredMakerState = {
      ...state,
      siteLocked,
      updatedAt: new Date().toISOString(),
    };
    saveMakerState(updated);
    res.json({ ok: true, siteLocked });
  });

  // ── Real Payment Gateway Routes (Razorpay & Stripe Server-Side) ─────────
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const rzpId = process.env.RAZORPAY_KEY_ID?.trim() || '';
    const rzpSecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim() || '';
    const razorpayConfigured = Boolean(rzpId && rzpSecret);
    const stripeConfigured = Boolean(stripeKey);

    res.json({
      razorpayConfigured,
      razorpayKeyId: razorpayConfigured ? rzpId : null,
      stripeConfigured,
      activeProvider: razorpayConfigured ? 'razorpay' : stripeConfigured ? 'stripe' : null,
      currency: 'INR',
    });
  });

  app.post('/api/payments/razorpay/order', async (req: Request, res: Response) => {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keyId || !keySecret) {
      res.status(503).json({
        error:
          'Razorpay is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings > Secrets to enable live charges.',
      });
      return;
    }

    const purpose = safeString(req.body?.purpose, 40);
    let amountInr = 0;
    if (purpose === 'pro_subscription') {
      amountInr = 100;
    } else if (purpose === 'hotel_booking') {
      const nights = Number(req.body?.nights);
      const rooms = Number(req.body?.rooms);
      const rate = Number(req.body?.pricePerNightInr);
      if (
        !Number.isFinite(nights) || nights < 1 || nights > 60 ||
        !Number.isFinite(rooms) || rooms < 1 || rooms > 20 ||
        !Number.isFinite(rate) || rate < 100 || rate > 500000
      ) {
        res.status(400).json({ error: 'Invalid booking amount parameters.' });
        return;
      }
      const subtotal = Math.round(nights) * Math.round(rooms) * Math.round(rate);
      const tax = Math.round(subtotal * 0.12);
      amountInr = subtotal + tax;
    } else {
      res.status(400).json({ error: 'Unsupported payment purpose.' });
      return;
    }

    try {
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountInr * 100, // paise
          currency: 'INR',
          receipt: `tv-${Date.now().toString(36)}`,
          notes: {
            purpose,
            label: safeString(req.body?.label, 80) || 'TRAVELVERSE',
          },
        }),
      });
      const data = (await rzpRes.json()) as { id?: string; amount?: number; currency?: string; error?: { description?: string } };
      if (!rzpRes.ok || !data?.id) {
        res.status(502).json({
          error: data?.error?.description || 'Failed to create Razorpay payment order.',
        });
        return;
      }
      res.json({
        orderId: data.id,
        amount: data.amount,
        currency: data.currency || 'INR',
        keyId,
        amountInr,
      });
    } catch {
      res.status(502).json({ error: 'Network error contacting Razorpay API.' });
    }
  });

  app.post('/api/payments/razorpay/verify', (req: Request, res: Response) => {
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      res.status(503).json({ error: 'Razorpay secret key is not configured.' });
      return;
    }
    const orderId = safeString(req.body?.razorpay_order_id, 128);
    const paymentId = safeString(req.body?.razorpay_payment_id, 128);
    const signature = safeString(req.body?.razorpay_signature, 256);
    if (!orderId || !paymentId || !signature) {
      res.status(400).json({ error: 'Missing payment verification fields.' });
      return;
    }

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    if (!safeEqualHex(expected, signature)) {
      res.status(400).json({ verified: false, error: 'Invalid payment signature.' });
      return;
    }

    res.json({ verified: true, paymentId, orderId });
  });

  app.post('/api/payments/stripe/checkout', async (req: Request, res: Response) => {
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    if (!stripeKey) {
      res.status(503).json({
        error: 'Stripe is not configured yet. Add STRIPE_SECRET_KEY in Settings > Secrets to enable live checkout.',
      });
      return;
    }
    const purpose = safeString(req.body?.purpose, 40);
    let amountInr = 0;
    let label = 'TRAVELVERSE Pro Membership';
    if (purpose === 'pro_subscription') {
      amountInr = 100;
    } else if (purpose === 'hotel_booking') {
      const nights = Number(req.body?.nights);
      const rooms = Number(req.body?.rooms);
      const rate = Number(req.body?.pricePerNightInr);
      if (
        !Number.isFinite(nights) || nights < 1 || nights > 60 ||
        !Number.isFinite(rooms) || rooms < 1 || rooms > 20 ||
        !Number.isFinite(rate) || rate < 100 || rate > 500000
      ) {
        res.status(400).json({ error: 'Invalid booking parameters.' });
        return;
      }
      const subtotal = Math.round(nights) * Math.round(rooms) * Math.round(rate);
      amountInr = subtotal + Math.round(subtotal * 0.12);
      label = safeString(req.body?.label, 80) || 'Hotel Booking';
    } else {
      res.status(400).json({ error: 'Unsupported payment purpose.' });
      return;
    }

    const baseUrl =
      process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`;

    try {
      const body = new URLSearchParams({
        mode: 'payment',
        success_url: `${baseUrl}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/?payment=cancelled`,
        'line_items[0][price_data][currency]': 'inr',
        'line_items[0][price_data][product_data][name]': label,
        'line_items[0][price_data][unit_amount]': String(amountInr * 100),
        'line_items[0][quantity]': '1',
      });
      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });
      const data = (await stripeRes.json()) as { id?: string; url?: string; error?: { message?: string } };
      if (!stripeRes.ok || !data?.url) {
        res.status(502).json({ error: data?.error?.message || 'Unable to start Stripe Checkout.' });
        return;
      }
      res.json({ sessionId: data.id, url: data.url, amountInr });
    } catch {
      res.status(502).json({ error: 'Network error contacting Stripe API.' });
    }
  });

  app.get('/api/payments/stripe/verify', async (req: Request, res: Response) => {
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    const sessionId = safeString(req.query?.session_id, 128);
    if (!stripeKey || !sessionId) {
      res.status(400).json({ verified: false });
      return;
    }
    try {
      const stripeRes = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
        { headers: { Authorization: `Bearer ${stripeKey}` } }
      );
      const data = (await stripeRes.json()) as { payment_status?: string };
      res.json({ verified: data?.payment_status === 'paid', paymentStatus: data?.payment_status });
    } catch {
      res.status(502).json({ verified: false });
    }
  });

  // Frontend mounting: Vite middleware in development, static dist/ in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const srcAssets = path.resolve(process.cwd(), 'src/assets');
    if (fs.existsSync(srcAssets)) {
      app.use('/src/assets', express.static(srcAssets));
    }
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TRAVELVERSE server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TRAVELVERSE server:', err);
  process.exit(1);
});
