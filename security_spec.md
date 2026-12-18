# Security Specification — B2 Minisoccer (Basement 2 Society)

## 1. Data Invariants
1. **Identity Integrity**: Every document in `/registrations/{registrationId}` must bind `ownerId == request.auth.uid` on creation, and `ownerId` is immutable on update.
2. **Email Verification Mandate**: All authenticated write operations require `request.auth.token.email_verified == true`.
3. **PII Isolation**: `/registrations/{registrationId}` contains captain PII (`captainName`, `whatsapp`, `ownerEmail`). Read/list access is strictly restricted to `resource.data.ownerId == request.auth.uid || isAdmin()`. Public collections (`/teams`, `/matches`) contain zero PII.
4. **Payment State Integrity & Terminal Locking**:
   - New registrations MUST start with `paymentStatus == 'PENDING'` and empty `paymentRef == ''`. Users cannot self-create a `PAID` registration without going through creation + automated payment verification.
   - Transitioning `paymentStatus` from `PENDING` to `PAID` requires a valid `paymentRef` (length 8–80) and may only change `['paymentStatus', 'paymentRef', 'updatedAt']`.
   - Once `paymentStatus` reaches `PAID` or `EXPIRED`, non-admin users cannot modify the registration document again.
5. **Temporal Integrity**: `createdAt == request.time` on creation and `updatedAt == request.time` on updates.
6. **Path & Size Hardening**: All document IDs are validated against `^[a-zA-Z0-9_-]+$` (`<= 128` chars), and every string/int field is strictly bounded.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Registration Create**: Anonymous client posts to `/registrations/reg_1` without `request.auth`.
2. **Identity Spoofing**: User `uid_A` creates `/registrations/reg_2` with `ownerId: "uid_B"`.
3. **Unverified Email Bypass**: Authenticated user with `email_verified: false` tries to create a registration or spoof admin email.
4. **Shadow / Ghost Field Injection**: User includes `isVerifiedByAdmin: true` or `freeSlot: true` in `/registrations/reg_3` create payload.
5. **Pre-Paid Bypass**: User creates `/registrations/reg_4` directly with `paymentStatus: "PAID"` instead of `"PENDING"`.
6. **Amount Tampering**: User creates `/registrations/reg_5` with `packageType: "JERSEY_BUNDLE"` and `amount: 1` instead of `750000`.
7. **PII Scraping List Query**: User `uid_A` attempts `list` on `/registrations` without scoping to `ownerId == uid_A`.
8. **Cross-Owner Read**: User `uid_A` attempts `get` on `/registrations/reg_owned_by_B`.
9. **Terminal State Replay / Mutate After Paid**: User `uid_A` attempts to change `teamName` or revert `paymentStatus` after `paymentStatus == "PAID"`.
10. **ID Poisoning**: Attacker creates `/registrations/invalid$id..with.1kb...` failing `isValidId()`.
11. **Public Standings Tampering**: Non-admin user attempts `write` to `/teams/team_1` or `/matches/match_1`.
12. **Self-Admin Escalation**: User attempts to write to `/admins/{request.auth.uid}` to grant themselves admin privileges.
