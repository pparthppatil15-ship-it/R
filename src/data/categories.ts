import type { CategoryItem } from '../types/travel';

type CatDef = [name: string, group: CategoryItem['group'], iconKey: string, description: string];

const RAW_CATEGORIES: CatDef[] = [
  // Mountains & Landforms (18)
  ['Mountains', 'Mountains & Landforms', 'mountain', 'Alpine peaks, high ranges, and scenic summits.'],
  ['Hill Stations', 'Mountains & Landforms', 'mountain-snow', 'Elevated retreat towns known for cool air and views.'],
  ['Snow Mountains', 'Mountains & Landforms', 'snowflake', 'Glaciated and snow-capped ridges year-round or seasonally.'],
  ['Valleys', 'Mountains & Landforms', 'trees', 'Lush river valleys, glacial troughs, and highland basins.'],
  ['Plateaus', 'Mountains & Landforms', 'layers', 'High tablelands and dramatic volcanic mesas.'],
  ['Volcanoes', 'Mountains & Landforms', 'flame', 'Active, dormant, and extinct volcanic calderas and cones.'],
  ['Canyons', 'Mountains & Landforms', 'compass', 'Deep gorges carved over millennia by rivers and wind.'],
  ['Gorges', 'Mountains & Landforms', 'compass', 'Steep rocky passages with dramatic vertical walls.'],
  ['Caves', 'Mountains & Landforms', 'circle-dot', 'Limestone caverns, sea caves, and prehistoric rock shelters.'],
  ['Deserts', 'Mountains & Landforms', 'sun', 'Arid plains, salt flats, and stark desert horizons.'],
  ['Sand Dunes', 'Mountains & Landforms', 'waves', 'Wind-sculpted golden dunes ideal for sunrise and sunset.'],
  ['Glaciers', 'Mountains & Landforms', 'snowflake', 'Slow-moving icefields and towering frozen fronts.'],
  ['Rock Formations', 'Mountains & Landforms', 'gem', 'Natural arches, pillars, tors, and geological wonders.'],
  ['High Passes', 'Mountains & Landforms', 'route', 'Dramatic mountain road and trekking crossings.'],
  ['Salt Flats', 'Mountains & Landforms', 'sparkles', 'Reflective mineral plains stretching to the horizon.'],
  ['Hot Springs', 'Mountains & Landforms', 'thermometer', 'Geothermal pools and natural mineral soaking sites.'],
  ['Cliffs & Escarpments', 'Mountains & Landforms', 'flag', 'Sheer coastal and inland drop-offs with vast vistas.'],
  ['Meadows', 'Mountains & Landforms', 'flower', 'Wildflower alpine meadows and rolling highland pastures.'],

  // Water & Coasts (18)
  ['Waterfalls', 'Water & Coasts', 'droplets', 'Cascading falls, stepped cataracts, and misty plunges.'],
  ['Rivers', 'Water & Coasts', 'waves', 'Major waterways, scenic riverfronts, and delta cruises.'],
  ['Lakes', 'Water & Coasts', 'waves', 'Freshwater, glacial, caldera, and heritage urban lakes.'],
  ['Islands', 'Water & Coasts', 'palmtree', 'Remote archipelagos, volcanic isles, and coastal havens.'],
  ['Beaches', 'Water & Coasts', 'umbrella', 'Sandy bays, pebble coves, and dramatic coastal stretches.'],
  ['Coral Reefs', 'Water & Coasts', 'fish', 'Living marine reefs suited to snorkeling and diving.'],
  ['Backwaters', 'Water & Coasts', 'anchor', 'Tranquil lagoons, canals, and palm-lined waterways.'],
  ['Lagoons', 'Water & Coasts', 'waves', 'Shallow sheltered coastal waters and turquoise basins.'],
  ['Fjords', 'Water & Coasts', 'compass', 'Deep glacial sea inlets walled by sheer cliffs.'],
  ['Mangroves', 'Water & Coasts', 'leaf', 'Intertidal coastal forests sheltering diverse wildlife.'],
  ['Estuaries & Deltas', 'Water & Coasts', 'waves', 'Where freshwater rivers meet tidal marine ecosystems.'],
  ['Dams & Reservoirs', 'Water & Coasts', 'landmark', 'Scenic catchment lakes, overlooks, and engineered basins.'],
  ['Sea Stacks', 'Water & Coasts', 'compass', 'Solitary coastal spires shaped by ocean erosion.'],
  ['Geysers', 'Water & Coasts', 'flame', 'Geothermal water eruptions in volcanic regions.'],
  ['Tide Pools', 'Water & Coasts', 'shell', 'Rocky coastal pools brimming with marine life.'],
  ['Lighthouses', 'Water & Coasts', 'navigation', 'Historic coastal beacons marking dramatic headlands.'],
  ['Harbors & Marinas', 'Water & Coasts', 'anchor', 'Working ports, waterfront promenades, and ferry hubs.'],
  ['Canals', 'Water & Coasts', 'route', 'Historic urban and countryside navigable waterways.'],

  // Forests & Wildlife (14)
  ['Forests', 'Forests & Wildlife', 'trees', 'Temperate, alpine, and deciduous woodlands.'],
  ['Rainforests', 'Forests & Wildlife', 'leaf', 'Dense tropical canopies rich in biodiversity.'],
  ['National Parks', 'Forests & Wildlife', 'shield', 'Protected natural reserves preserving ecosystems.'],
  ['Wildlife Sanctuaries', 'Forests & Wildlife', 'binoculars', 'Dedicated habitats for native fauna and conservation.'],
  ['Bird Watching', 'Forests & Wildlife', 'feather', 'Wetlands, flyways, and reserves for avian life.'],
  ['Safari Reserves', 'Forests & Wildlife', 'binoculars', 'Open savannas and woodland drives for wildlife viewing.'],
  ['Botanical Gardens', 'Forests & Wildlife', 'flower', 'Curated collections of native and rare plant species.'],
  ['Wetlands', 'Forests & Wildlife', 'droplets', 'Marshes, bogs, and vital seasonal bird habitats.'],
  ['Bamboo Groves', 'Forests & Wildlife', 'trees', 'Tall serene bamboo walkways and forest pockets.'],
  ['Alpine Tundra', 'Forests & Wildlife', 'snowflake', 'High-elevation treeless zones with hardy flora.'],
  ['Marine Reserves', 'Forests & Wildlife', 'fish', 'Protected oceanic waters for sea life recovery.'],
  ['Eco Villages', 'Forests & Wildlife', 'leaf', 'Community-led sustainable rural travel destinations.'],
  ['Pine & Cedar Woods', 'Forests & Wildlife', 'trees', 'Fragrant coniferous highland forests and trails.'],
  ['Nature Trails', 'Forests & Wildlife', 'footprints', 'Marked interpretive walks through natural corridors.'],

  // Heritage & Architecture (18)
  ['Historical Places', 'Heritage & Architecture', 'landmark', 'Sites shaped by centuries of human history.'],
  ['UNESCO Heritage Sites', 'Heritage & Architecture', 'award', 'Internationally recognized cultural and natural wonders.'],
  ['Temples', 'Heritage & Architecture', 'landmark', 'Sacred architectural complexes and pilgrim landmarks.'],
  ['Forts', 'Heritage & Architecture', 'castle', 'Hilltop citadels, stone ramparts, and defensive bastions.'],
  ['Palaces', 'Heritage & Architecture', 'crown', 'Royal residences with courtyards, gardens, and murals.'],
  ['Museums', 'Heritage & Architecture', 'building', 'Art, history, anthropology, and natural history collections.'],
  ['Monuments & Memorials', 'Heritage & Architecture', 'landmark', 'Civic landmarks honoring pivotal historical events.'],
  ['Ancient Ruins', 'Heritage & Architecture', 'columns', 'Archaeological remains of early civilizations.'],
  ['Rock-Cut Caves', 'Heritage & Architecture', 'circle-dot', 'Monolithic carved sanctuaries, stupas, and frescoes.'],
  ['Stepwells', 'Heritage & Architecture', 'layers', 'Intricate geometric subterranean water architecture.'],
  ['Churches & Cathedrals', 'Heritage & Architecture', 'landmark', 'Historic basilicas, chapels, and Gothic masterpieces.'],
  ['Mosques & Shrines', 'Heritage & Architecture', 'landmark', 'Architectural prayer halls, minarets, and domes.'],
  ['Monasteries', 'Heritage & Architecture', 'landmark', 'Peaceful hilltop retreats and spiritual heritage sites.'],
  ['Stupas & Pagodas', 'Heritage & Architecture', 'landmark', 'Tiered Buddhist monuments and relic shrines.'],
  ['Old Towns', 'Heritage & Architecture', 'home', 'Preserved historic quarters and cobblestone lanes.'],
  ['Modern Architecture', 'Heritage & Architecture', 'building', 'Innovative skylines, pavilions, and civic design.'],
  ['Bridges & Aqueducts', 'Heritage & Architecture', 'route', 'Iconic spans and historic engineering feats.'],
  ['Castles & Citadels', 'Heritage & Architecture', 'castle', 'Medieval stone fortresses across hills and cliffs.'],

  // Adventure & Outdoors (18)
  ['Adventure', 'Adventure & Outdoors', 'compass', 'Active outdoor journeys across diverse terrain.'],
  ['Trekking', 'Adventure & Outdoors', 'footprints', 'Multi-day mountain and wilderness trail routes.'],
  ['Hiking', 'Adventure & Outdoors', 'footprints', 'Day hikes from gentle ridges to summit climbs.'],
  ['Camping', 'Adventure & Outdoors', 'tent', 'Overnight stays under open skies at designated sites.'],
  ['Skiing & Snowboarding', 'Adventure & Outdoors', 'snowflake', 'Winter slopes, alpine resorts, and backcountry runs.'],
  ['Boating', 'Adventure & Outdoors', 'anchor', 'Calm lake rides, ferries, and scenic cruises.'],
  ['Kayaking & Canoeing', 'Adventure & Outdoors', 'waves', 'Paddling tranquil rivers, coves, and fjords.'],
  ['River Rafting', 'Adventure & Outdoors', 'waves', 'White-water rapids guided on mountain rivers.'],
  ['Scuba Diving', 'Adventure & Outdoors', 'fish', 'Reefs, wrecks, and open-water marine exploration.'],
  ['Snorkeling', 'Adventure & Outdoors', 'fish', 'Accessible shallow-water reef observation.'],
  ['Rock Climbing', 'Adventure & Outdoors', 'mountain', 'Crags, bouldering areas, and alpine ascents.'],
  ['Paragliding', 'Adventure & Outdoors', 'wind', 'Soaring launches above valleys and coastlines.'],
  ['Cycling Routes', 'Adventure & Outdoors', 'bike', 'Scenic road loops, greenways, and mountain tracks.'],
  ['Ziplining', 'Adventure & Outdoors', 'wind', 'Forest canopy and canyon aerial crossings.'],
  ['Surfing', 'Adventure & Outdoors', 'waves', 'Consistent coastal breaks for beginners and pros.'],
  ['Caving & Spelunking', 'Adventure & Outdoors', 'circle-dot', 'Guided subterranean passages and chambers.'],
  ['Mountaineering', 'Adventure & Outdoors', 'mountain-snow', 'Technical high-altitude expeditions with local guides.'],
  ['Stargazing', 'Adventure & Outdoors', 'moon', 'Dark-sky reserves far from urban light pollution.'],

  // Culture, Food & Urban (14)
  ['Cities', 'Culture, Food & Urban', 'building', 'Vibrant capitals, port hubs, and cultural centers.'],
  ['Villages', 'Culture, Food & Urban', 'home', 'Rural settlements preserving craft and heritage.'],
  ['Local Food & Cuisine', 'Culture, Food & Urban', 'utensils', 'Regional dishes, markets, and culinary traditions.'],
  ['Street Food Districts', 'Culture, Food & Urban', 'utensils', 'Night markets, chaat lanes, and local food alleys.'],
  ['Bazaars & Markets', 'Culture, Food & Urban', 'shopping-bag', 'Traditional trading squares, textiles, and spice souks.'],
  ['Culture & Heritage', 'Culture, Food & Urban', 'globe', 'Living traditions, festivals, and regional identity.'],
  ['Art Galleries', 'Culture, Food & Urban', 'palette', 'Contemporary, classical, and indigenous art spaces.'],
  ['Handicrafts & Artisans', 'Culture, Food & Urban', 'palette', 'Pottery, weaving, metalwork, and heritage workshops.'],
  ['Festivals & Carnivals', 'Culture, Food & Urban', 'sparkles', 'Seasonal cultural celebrations across communities.'],
  ['Music & Performing Arts', 'Culture, Food & Urban', 'music', 'Concert halls, folk stages, and historic theaters.'],
  ['Scenic Drives', 'Culture, Food & Urban', 'car', 'Coastal highways, mountain loops, and heritage roads.'],
  ['Scenic Trains', 'Culture, Food & Urban', 'train', 'Historic mountain railways and panoramic rail journeys.'],
  ['Photography Spots', 'Culture, Food & Urban', 'camera', 'Vantage points famed for light, scale, and framing.'],
  ['Viewpoints & Overlooks', 'Culture, Food & Urban', 'eye', 'Elevated terraces and panoramic horizon stops.'],

  // Science, Wellness & Specialty (12)
  ['Observatories', 'Science, Wellness & Specialty', 'telescope', 'Astronomical domes and public sky-watching sites.'],
  ['Planetariums', 'Science, Wellness & Specialty', 'moon', 'Immersive celestial theaters and space education halls.'],
  ['Science Centers', 'Science, Wellness & Specialty', 'flask', 'Interactive museums for science and innovation.'],
  ['Sports Venues', 'Science, Wellness & Specialty', 'trophy', 'Iconic stadiums, arenas, and Olympic parks.'],
  ['Universities & Libraries', 'Science, Wellness & Specialty', 'book-open', 'Historic campuses and architectural reading rooms.'],
  ['Wellness & Yoga Retreats', 'Science, Wellness & Specialty', 'heart', 'Restorative centers focused on calm and mindfulness.'],
  ['Thermal Spas', 'Science, Wellness & Specialty', 'thermometer', 'Geothermal bathing houses and mineral wellness towns.'],
  ['Hidden Gems', 'Science, Wellness & Specialty', 'compass', 'Quieter lesser-known places beyond main crowds.'],
  ['Solo Travel Hubs', 'Science, Wellness & Specialty', 'user', 'Walkable destinations with strong transit and community.'],
  ['Family Friendly', 'Science, Wellness & Specialty', 'users', 'Accessible parks, museums, and multi-age attractions.'],
  ['Night Skylines', 'Science, Wellness & Specialty', 'moon', 'Illuminated waterfronts, towers, and evening promenades.'],
  ['Pilgrimage Circuits', 'Science, Wellness & Specialty', 'landmark', 'Historic multi-stop sacred and spiritual routes.'],
];

export const CATEGORIES: CategoryItem[] = RAW_CATEGORIES.map(
  ([name, group, iconKey, description]) => ({
    id: name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
    name,
    group,
    iconKey,
    description,
  })
);

export const CATEGORY_GROUPS: CategoryItem['group'][] = [
  'Mountains & Landforms',
  'Water & Coasts',
  'Forests & Wildlife',
  'Heritage & Architecture',
  'Adventure & Outdoors',
  'Culture, Food & Urban',
  'Science, Wellness & Specialty',
];
