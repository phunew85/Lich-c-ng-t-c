# Firestore Security Specification

## 1. Data Invariants
1. **Creator & Ownership Integrity**: Every `scheduleItems` document must bind `createdBy` to `request.auth.uid` on creation and keep `createdBy` immutable on update.
2. **Public vs. Draft Isolation**: Only `scheduleItems` with `visibility == 'school'` are readable without elevated privileges. Draft items (`visibility == 'draft'`) are readable only by their creator or verified editors/admins.
3. **RBAC Elevation Protection**: No user can self-assign roles into `/admins/{uid}` or `/editors/{uid}`. Only verified admins (bootstrapped admin `phunew@gmail.com` with `email_verified == true`, or existing `/admins/{uid}` entries) can grant or revoke editor/admin records.
4. **PII Isolation**: Email addresses stored in `/admins/{uid}` and `/editors/{uid}` are readable only by the document owner (`uid == request.auth.uid`) or an admin, never publicly or by arbitrary signed-in users.
5. **Temporal Integrity**: `createdAt` and `updatedAt` must strictly equal `request.time` on creation, and `createdAt` is immutable on update while `updatedAt == request.time`.
6. **Terminal State Locking**: Once a `scheduleItems` document reaches `status == 'cancelled'` or `status == 'completed'`, non-admin editors cannot mutate it; only an admin override (`isAdmin()`) can reopen or correct it.
7. **Strict Schema & Size Bounds**: Every string field enforces `.size()` bounds and regex validation where applicable; `keys().hasAll` + `keys().hasOnly` prevents ghost/shadow fields on create, and `affectedKeys().hasOnly` gates every update action.
8. **Query Cost Protection**: `allow list` rules never call `get()` or `exists()` and always filter directly against `resource.data`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: Create `scheduleItems` without `request.auth` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Create `scheduleItems` with `email_verified == false` -> `PERMISSION_DENIED`.
3. **Identity Spoofing**: Create `scheduleItems` setting `createdBy` to another user's UID -> `PERMISSION_DENIED`.
4. **Shadow / Ghost Field Injection**: Create `scheduleItems` with extra `isOfficialVerified: true` field -> `PERMISSION_DENIED`.
5. **Client Timestamp Forgery**: Create `scheduleItems` with custom past/future `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
6. **Path ID Poisoning**: Create `scheduleItems` with 500-char invalid document ID containing `/` or spaces -> `PERMISSION_DENIED`.
7. **Privilege Self-Escalation**: Non-admin user tries to write `/admins/{myUid}` or `/editors/{myUid}` -> `PERMISSION_DENIED`.
8. **Email Spoofing Attack**: User with `email == 'phunew@gmail.com'` and `email_verified == false` attempts admin write -> `PERMISSION_DENIED`.
9. **Draft Scraping via List**: Unauthenticated or standard teacher queries `scheduleItems` without `where('visibility', '==', 'school')` -> `PERMISSION_DENIED`.
10. **PII Leak Attempt**: Non-admin user calls `get` on `/editors/{otherUid}` -> `PERMISSION_DENIED`.
11. **Terminal State Bypass**: Non-admin editor attempts to modify a `cancelled` or `completed` schedule item -> `PERMISSION_DENIED`.
12. **Array Exhaustion**: User writes 100 items or non-string entries into `staffSubscriptions/{uid}.starredItemIds` -> `PERMISSION_DENIED`.
