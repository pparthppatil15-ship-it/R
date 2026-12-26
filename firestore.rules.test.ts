/**
 * Security TDD spec runner matrix for TRAVELVERSE firestore.rules.
 * Each payload below corresponds to the Dirty Dozen in security_spec.md
 * and must be rejected with PERMISSION_DENIED by Firestore Security Rules.
 */
export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Unauthenticated hotel create',
    path: 'hotels/hotel-1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'User profile privilege escalation (role: admin)',
    path: 'users/alice',
    operation: 'create',
    payload: { uid: 'alice', displayName: 'Alice', email: 'alice@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Spoofed ownerId creating hotel for another user',
    path: 'hotels/hotel-2',
    operation: 'create',
    payload: { ownerId: 'bob-uid', name: 'Spoof Inn' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection (isFeatured: true) on hotel create',
    path: 'hotels/hotel-3',
    operation: 'create',
    payload: { isFeatured: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Cross-user PII read on /users/{otherUid}',
    path: 'users/other-uid',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Non-owner PII read on /hotels/{hotelId}/private/contact',
    path: 'hotels/hotel-1/private/contact',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphan booking referencing non-existent hotelId',
    path: 'bookings/b-1',
    operation: 'create',
    payload: { hotelId: 'does-not-exist' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Negative totalInr or zero nights on booking create',
    path: 'bookings/b-2',
    operation: 'create',
    payload: { totalInr: -500, nights: 0 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Terminal state bypass updating cancelled booking',
    path: 'bookings/b-3',
    operation: 'update',
    payload: { bookingStatus: 'confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable guestUid overwrite on booking update',
    path: 'bookings/b-4',
    operation: 'update',
    payload: { guestUid: 'attacker-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Poisoned document ID (>128 chars or path chars)',
    path: `hotels/${'a'.repeat(160)}`,
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unscoped list query scraping all bookings',
    path: 'bookings',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
] as const;
