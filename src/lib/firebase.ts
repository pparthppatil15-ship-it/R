import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { HotelBooking, HotelListing, UserReview } from '../types/travel';

const app = initializeApp(firebaseConfig);
// Explicit named database ID required by provisioned Firestore Enterprise database.
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const MAKER_EMAIL = 'pparthppatil15@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection verification against Firestore server
let connectionTested = false;
export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function isMakerUser(user: User | null): boolean {
  return Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === MAKER_EMAIL.toLowerCase()
  );
}

// ── Auth Helpers ───────────────────────────────────────────────────────────
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithGooglePopup(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  await syncUserProfile(cred.user);
  return cred.user;
}

export async function signInEmail(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  await syncUserProfile(cred.user);
  return cred.user;
}

export async function signUpEmail(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = name.trim().slice(0, 80);
  if (cleanName) {
    await updateProfile(cred.user, { displayName: cleanName });
  }
  await syncUserProfile(cred.user, cleanName);
  return cred.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

function safeHttpsUrl(raw?: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim().slice(0, 600);
  if (trimmed.startsWith('https://')) return trimmed;
  return '';
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || `id-${Date.now()}`;
}

export async function syncUserProfile(user: User, displayNameOverride?: string): Promise<void> {
  const path = `users/${user.uid}`;
  const displayName = (displayNameOverride || user.displayName || user.email?.split('@')[0] || 'Traveler')
    .trim()
    .slice(0, 80);
  const email = (user.email || 'unknown@local').trim().slice(0, 160);
  const photoUrl = safeHttpsUrl(user.photoURL);

  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDocFromServer(ref).catch(() => null);
    if (snap && snap.exists()) {
      await updateDoc(ref, {
        displayName,
        ...(photoUrl ? { photoUrl } : {}),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: user.uid,
        displayName,
        email,
        role: 'user',
        ...(photoUrl ? { photoUrl } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    // Non-blocking profile sync log for debugging
    console.warn('Profile sync notice:', path, error instanceof Error ? error.message : String(error));
  }
}

// ── Hotels Catalog ─────────────────────────────────────────────────────────
export async function listActiveHotels(maxCount = 50): Promise<HotelListing[]> {
  const path = 'hotels';
  try {
    const q = query(collection(db, path), where('status', '==', 'active'), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<HotelListing, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listMyHotels(ownerUid: string): Promise<HotelListing[]> {
  const path = 'hotels';
  try {
    const q = query(collection(db, path), where('ownerId', '==', ownerUid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<HotelListing, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface CreateHotelInput {
  name: string;
  city: string;
  country: string;
  address: string;
  description: string;
  pricePerNightInr: number;
  roomsAvailable: number;
  roomType: string;
  checkInTime: string;
  checkOutTime: string;
  amenities: string[];
  imageUrl?: string;
  managerName: string;
  contactEmail: string;
  contactPhone: string;
}

export async function createHotelListing(input: CreateHotelInput): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first to register a hotel.');
  }

  const slug = sanitizeId(input.name.toLowerCase()).slice(0, 48);
  const hotelId = `${slug}-${Date.now().toString(36)}`;
  const publicRef = doc(db, 'hotels', hotelId);
  const privateRef = doc(db, 'hotels', hotelId, 'private', 'contact');

  const safeImg = safeHttpsUrl(input.imageUrl);
  const cleanAmenities = input.amenities
    .map((a) => a.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 10);

  const batch = writeBatch(db);
  batch.set(publicRef, {
    ownerId: user.uid,
    name: input.name.trim().slice(0, 120),
    city: input.city.trim().slice(0, 80),
    country: input.country.trim().slice(0, 80),
    address: input.address.trim().slice(0, 200),
    description: input.description.trim().slice(0, 1200),
    pricePerNightInr: Math.max(100, Math.min(500000, Math.round(input.pricePerNightInr))),
    roomsAvailable: Math.max(0, Math.min(5000, Math.round(input.roomsAvailable))),
    roomType: input.roomType.trim().slice(0, 60),
    checkInTime: input.checkInTime.trim().slice(0, 20),
    checkOutTime: input.checkOutTime.trim().slice(0, 20),
    amenities: cleanAmenities,
    ...(safeImg ? { imageUrl: safeImg } : {}),
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(privateRef, {
    ownerId: user.uid,
    managerName: input.managerName.trim().slice(0, 80),
    contactEmail: input.contactEmail.trim().slice(0, 160),
    contactPhone: input.contactPhone.trim().slice(0, 30),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return hotelId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `hotels/${hotelId}`);
  }
}

export async function toggleHotelStatus(
  hotel: HotelListing,
  nextStatus: 'active' | 'paused'
): Promise<void> {
  const path = `hotels/${hotel.id}`;
  try {
    await updateDoc(doc(db, 'hotels', hotel.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteHotelListing(hotelId: string): Promise<void> {
  const path = `hotels/${hotelId}`;
  try {
    await deleteDoc(doc(db, 'hotels', hotelId, 'private', 'contact')).catch(() => undefined);
    await deleteDoc(doc(db, 'hotels', hotelId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ── Hotel Bookings ─────────────────────────────────────────────────────────
export async function createBookingRecord(params: {
  hotel: HotelListing;
  guestName: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  rooms: number;
  guests: number;
  totalInr: number;
  paymentProvider: 'razorpay' | 'stripe' | 'pending_gateway';
  paymentRef?: string;
  notes?: string;
}): Promise<HotelBooking> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first to book a hotel.');
  }

  const bookingId = `bk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const ticketCode = `TV-${Date.now().toString(36).toUpperCase().slice(-5)}-${Math.random()
    .toString(36)
    .toUpperCase()
    .slice(2, 6)}`;

  const payload = {
    ticketCode,
    hotelId: params.hotel.id,
    hotelName: params.hotel.name.slice(0, 120),
    hotelOwnerId: params.hotel.ownerId,
    guestUid: user.uid,
    guestName: params.guestName.trim().slice(0, 80),
    checkInDate: params.checkInDate,
    checkOutDate: params.checkOutDate,
    nights: Math.max(1, Math.min(60, Math.round(params.nights))),
    rooms: Math.max(1, Math.min(20, Math.round(params.rooms))),
    guests: Math.max(1, Math.min(60, Math.round(params.guests))),
    totalInr: Math.max(100, Math.min(50000000, Math.round(params.totalInr))),
    paymentProvider: params.paymentProvider,
    ...(params.paymentRef ? { paymentRef: params.paymentRef.slice(0, 160) } : {}),
    // Client-SDK writes create in requested/awaiting_payment per zero-trust rules;
    // server-verified payment receipts are shown immediately alongside the ticket code.
    paymentStatus: 'awaiting_payment' as const,
    bookingStatus: 'requested' as const,
    ...(params.notes?.trim() ? { notes: params.notes.trim().slice(0, 400) } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'bookings', bookingId), payload);
    return {
      id: bookingId,
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `bookings/${bookingId}`);
  }
}

export async function listMyBookings(guestUid: string): Promise<HotelBooking[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), where('guestUid', '==', guestUid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<HotelBooking, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listBookingsForMyHotels(ownerUid: string): Promise<HotelBooking[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), where('hotelOwnerId', '==', ownerUid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<HotelBooking, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelBookingRecord(bookingId: string): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      bookingStatus: 'cancelled',
      paymentStatus: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ── Cloud Traveler Reviews ─────────────────────────────────────────────────
export async function listCloudReviews(): Promise<UserReview[]> {
  const path = 'reviews';
  try {
    const q = query(collection(db, path), where('rating', '>=', 1), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        destinationId: String(data.destinationId ?? ''),
        destinationName: String(data.destinationName ?? ''),
        authorName: String(data.authorName ?? 'Traveler'),
        rating: Number(data.rating ?? 5),
        visitSeason: String(data.visitSeason ?? 'Any season'),
        title: String(data.title ?? ''),
        comment: String(data.comment ?? ''),
        tips: data.tips ? String(data.tips) : undefined,
        createdAt:
          data.createdAt && typeof data.createdAt.toDate === 'function'
            ? data.createdAt.toDate().toISOString()
            : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCloudReview(
  entry: Omit<UserReview, 'id' | 'createdAt'>
): Promise<UserReview> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in required to publish a cloud review.');
  }
  const reviewId = `rev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'reviews', reviewId), {
      destinationId: sanitizeId(entry.destinationId),
      destinationName: entry.destinationName.trim().slice(0, 120),
      authorId: user.uid,
      authorName: entry.authorName.trim().slice(0, 80),
      rating: Math.max(1, Math.min(5, Math.round(entry.rating))),
      visitSeason: entry.visitSeason.trim().slice(0, 40),
      title: entry.title.trim().slice(0, 120),
      comment: entry.comment.trim().slice(0, 1200),
      ...(entry.tips?.trim() ? { tips: entry.tips.trim().slice(0, 300) } : {}),
      createdAt: serverTimestamp(),
    });
    return {
      ...entry,
      id: reviewId,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${reviewId}`);
  }
}

export async function deleteCloudReview(reviewId: string): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
