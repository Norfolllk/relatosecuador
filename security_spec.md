# Security Specification — Relatos del Ecuador (Firestore)

## 1. Data Invariants
1. Every document ID matches `^[a-zA-Z0-9_\-]+$` and has length `1..128`.
2. Private PII (`email`) is strictly isolated in `/users/{userId}` and readable only by the owner (`request.auth.uid == userId`) or a verified admin.
3. No user can self-assign `profesor` or `desarrollador` roles in `/users/{userId}` or write into `/admins/{userId}` unless already a verified admin.
4. Every student classroom progress record (`/students/{studentId}`) and submission (`/quizSubmissions/{id}`, `/arcsSubmissions/{id}`) carries an immutable `ownerUid` bound to `request.auth.uid` on create (or set by admin).
5. All shared curriculum catalog documents (`/storyOverrides`, `/customGames`, `/contentSettings`, `/quizzes`, `/arcsItems`) include `published: bool` and can only be written by a verified admin; `list` rules check `isAdmin() || resource.data.published == true`.
6. Every `create` sets `createdAt == request.time` and `updatedAt == request.time`; every `update` keeps `createdAt` immutable and sets `updatedAt == request.time`.
7. Every `update` validates the complete post-update document through `isValid[Entity](incoming())` AND restricts changed keys using `affectedKeys().hasOnly([...])`.
8. Unbounded arrays are prohibited; every list field has a strict `.size() <= MAX` bound.
9. Teacher-only research logs (`/observations`, `/ludicSessions`) are restricted strictly to verified admins.
10. Quiz and ARCS submissions are immutable for students once created (only verified admins may edit or delete).
11. Independent visual/spatial collections (`/map3dScenes`, `/timelineMapMeta`, `/map3dMedia`, `/galleryItems`, `/mediatecaItems`) include `published: bool` and `authorUid`; only verified admins can create, update, or delete records, while non-admin reads strictly filter `published == true`.
12. Asset URL fields (`mapUrl`, `src`, `url`) strictly reject inline base64 `data:` URIs (`!val.matches('^data:.*')`) and enforce `<= 500` chars so Firestore documents never store binary blobs or raw HTML.

## 2. "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Unauthenticated read of `/users/u1`**: No auth token -> denied.
2. **Unverified admin email spoof**: `auth.token.email = "alexander.garofalo.ag@gmail.com"`, `email_verified = false` -> denied.
3. **Self-assigned admin role on `/users/{uid}` create**: `{ uid, displayName, email, role: "desarrollador", createdAt, updatedAt }` -> denied.
4. **Shadow/ghost field on `/students/{id}` create**: valid student payload + `{ isAdmin: true }` -> denied by `keys().hasOnly(...)`.
5. **Owner spoofing on `/students/{id}` create**: `{ ownerUid: "other-uid", ... }` -> denied.
6. **ID poisoning**: document ID of 200 characters or containing spaces/dots `../../evil` -> denied by `isValidId()`.
7. **Timestamp forgery**: `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> denied.
8. **Cross-user PII read**: User A calls `get /users/userB` -> denied.
9. **Blanket list scraping**: Non-admin calls `list /students` without `where('ownerUid', '==', uid)` -> denied.
10. **Non-admin curriculum tampering**: Student calls `update /quizzes/q1` -> denied.
11. **Value poisoning on `/students/{id}` update**: `{ name: 12345 }` or 1000-char string -> denied by `isValidStudentProfile()`.
12. **Mutating terminal quiz submission**: Student calls `update /quizSubmissions/sub1` to change `grade10` from `5` to `10` -> denied.
13. **Base64 blob injection on `/galleryItems/{id}` or `/map3dMedia/{id}`**: `src: "data:image/png;base64,..."` -> denied by `isSafeAssetUrl()`.
14. **Non-admin 3D map scene overwrite**: Student calls `create /map3dScenes/u3-t-03` -> denied by `isAdmin()`.

