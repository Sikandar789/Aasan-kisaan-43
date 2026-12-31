# Aasan Kisaan — Firestore Security Specification

## 1. Data Invariants
1. Farmers can only read, create, update, and delete their own `users/{userId}`, `crops/{cropId}`, `crop_tasks/{taskId}`, `crop_diagnoses/{diagnosisId}`, and `conversations/{conversationId}` records (`ownerId == request.auth.uid`).
2. `mandi_prices`, `articles`, `marketplace_products`, and `notifications` are publicly readable (verified listings only for marketplace) and strictly **admin-only writable**.
3. A `crop_task` must reference an existing `cropId` belonging to `request.auth.uid`.
4. All timestamps (`createdAt`, `updatedAt`) must match `request.time` on write.
5. Client users cannot self-promote to `admin_users` or spoof another user's `ownerId`/`uid`.
6. Admin privilege requires EITHER an existing document in `admin_users/{uid}` OR `request.auth.token.email_verified == true && request.auth.token.email == 'sikandararain789@gmail.com'`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Cross-user profile read**: User A calls `get /users/userB`.
2. **Identity spoofing on crop create**: User A creates `/crops/c1` with `ownerId: "userB"`.
3. **Ghost field / Shadow update on profile**: User A updates `/users/userA` adding `isAdmin: true`.
4. **Non-admin mandi price tampering**: Regular farmer writes to `/mandi_prices/p1`.
5. **Unverified email admin spoofing**: User with `email: 'sikandararain789@gmail.com'` and `email_verified: false` writes to `/mandi_prices/p1`.
6. **Self-promotion to admin_users**: Regular farmer creates `/admin_users/{uid}` with `{ role: "admin" }`.
7. **Orphaned crop task**: User A creates `/crop_tasks/t1` referencing `cropId: "nonexistent"`.
8. **Cross-user task creation**: User A creates `/crop_tasks/t1` referencing User B's `cropId`.
9. **ID poisoning**: User creates `/crops/` doc with 200-char or invalid symbol ID.
10. **Client timestamp forgery**: User creates `/crops/c1` with `createdAt: "2020-01-01"`.
11. **Unscoped list query on crops**: User A runs `list /crops` without `where('ownerId', '==', userA)`.
12. **Blanket read on listing reports**: Regular farmer runs `list /listing_reports`.
