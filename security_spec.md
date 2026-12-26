# TRAVELVERSE Security Specification (Phase 0 TDD)

## Data Invariants
1. **Identity Integrity**: Every user profile (`/users/{uid}`), hotel (`/hotels/{hotelId}`), hotel private contact (`/hotels/{hotelId}/private/contact`), booking (`/bookings/{bookingId}`), and review (`/reviews/{reviewId}`) must bind its owner/author/guest UID strictly to `request.auth.uid`.
2. **No Self-Assigned Admin/Privileged Roles**: Users cannot write to `/admins/{uid}` and `/users/{uid}` only accepts `role == 'user'`. The initial Maker/Admin email (`pparthppatil15@gmail.com`) requires `request.auth.token.email_verified == true`.
3. **PII Isolation**: User emails (`/users/{uid}`) and hotel contact details (`/hotels/{hotelId}/private/contact`) are strictly readable only by the document owner or verified admin.
4. **Master Gate**: `/hotels/{hotelId}/private/contact` checks the parent `/hotels/{hotelId}` document owner via `get()`.
5. **Booking Integrity & Terminal States**: A booking can only reference an existing hotel, binds `guestUid == request.auth.uid` and `hotelOwnerId` to the real hotel document owner, and forbids non-admin updates once `bookingStatus == 'cancelled'`.
6. **Verified Server Timestamps & Strict Schema**: Every `create` verifies `createdAt == request.time`, `updatedAt == request.time`, `hasAll(...)`, `hasOnly(...)`, type bounds, size limits, and safe document IDs matching `^[a-zA-Z0-9_\-]+$`.
7. **Query Enforcement**: Every `allow list` rule enforces ownership/visibility on `resource.data` directly in the rule rather than trusting the client.

## Dirty Dozen Adversarial Payloads (all expected `PERMISSION_DENIED`)
1. Unauthenticated write to `/hotels/hotel-1`.
2. User profile creation with `role: "admin"` (privilege escalation).
3. Spoofed `ownerId` creating `/hotels/hotel-2` as another user's UID.
4. Shadow field injection (`isFeatured: true`) on `/hotels/hotel-3` create.
5. Reading another user's `/users/{otherUid}` document (PII leak).
6. Reading another hotel's `/hotels/{hotelId}/private/contact` document (PII leak).
7. Creating `/bookings/b-1` referencing a non-existent `hotelId`.
8. Creating `/bookings/b-2` with `totalInr: -500` or `nights: 0`.
9. Updating `/bookings/b-3` once `bookingStatus` is `'cancelled'` (terminal state bypass).
10. Overwriting immutable `guestUid` or `createdAt` on booking update.
11. Poisoning a document ID with `1500+` characters or invalid chars (`../admin`).
12. Unscoped `list` query on `/bookings` by a user attempting to scrape all guests' reservations.
