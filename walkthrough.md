# Aasan Kisaan — Audit & Verification Walkthrough

# Security Summary

- **Secrets & API key isolation**: `GEMINI_API_KEY` is read strictly on the Express server via `process.env.GEMINI_API_KEY` and is never exposed to client code or UI inputs. All Gemini calls keep `store: false`.
- **Backend request validation & hardening (`server.ts`)**:
  - Disabled `X-Powered-By`, enabled `trust proxy`, and added `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` headers.
  - Added per-IP in-memory rate limits on `/api/ai/crop-doctor` (15 requests/min) and `/api/ai/assistant` (25 requests/min).
  - Enforced strict numeric latitude/longitude validation against the fixed Open-Meteo HTTPS host (preventing arbitrary URL fetching).
  - Enforced Zod schema validation on AI endpoints and magic-byte verification on uploaded crop images (JPEG, PNG, WebP) so spoofed file payloads are rejected before calling the AI model.
- **Database access control (`firestore.rules`)**:
  - Global default-deny fallback with strict document ID checks, field allowlists, data type/length validation, and `request.time` timestamp enforcement.
  - Strict owner isolation for `users`, `crops`, `crop_tasks`, `crop_diagnoses`, and `conversations`.
  - Public reads only for verified `mandi_prices`, published `articles`, approved `marketplace_products`, and `notifications`; writes/deletes restricted to verified admin (`email_verified == true && email == 'sikandararain789@gmail.com'` or allowlisted `admin_users` entries).
  - Listing report updates are restricted to admins modifying only the `status` field.
- **Client safety & dependencies**:
  - Zero raw HTML injection sinks (`dangerouslySetInnerHTML`, `innerHTML`).
  - Marketplace `tel:` links are stripped to digits and `+` before rendering as clickable hrefs.
  - `bun audit` completed with **0 vulnerabilities** across 395 packages.
- **Offline sync & data integrity fixes**:
  - Added local caching for public catalogs (`mandi_prices`, `articles`, `marketplace_products`, `notifications`).
  - Added an ordered offline sync queue for signed-in crop and task mutations with temporary ID remapping on reconnect.
  - Fixed cascading deletes when removing crops (removes linked `crop_tasks`) and accounts (deletes owned `crops`, `crop_tasks`, `crop_diagnoses`, `conversations`, and `users/{uid}` in batches before `deleteUser`).
  - Switched admin mandi CSV/manual imports to chunked Firestore `writeBatch` writes with a 100-row CSV batch guard.
  - Hydrated `crop_diagnoses` and `conversations` from Firestore on sign-in and stopped re-fetching user records on language switches.

## PoC Verification

1. **Automated Unit Tests**: `npx --yes tsx --test src/utils/calculators.test.ts src/utils/mandi.test.ts` — **7/7 passed** (land unit conversions, negative input rejection, irrigation water estimation, profit/loss math, mandi filtering, CSV row validation, trend sorting).
2. **Build & Type Check**: Both `compile_applet` (Vite production build) and `lint_applet` (`tsc --noEmit`) succeeded with **0 errors**.
3. **API Hardening & Input Validation Checks**:
   - `GET /api/health` returned `200 OK` with `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and no `X-Powered-By` header.
   - `GET /api/weather?lat=999&lon=0` returned `400 {"error":"Invalid coordinates provided."}`.
   - `POST /api/ai/crop-doctor` with non-JPEG base64 bytes declared as `image/jpeg` returned `400 {"error":"Uploaded file bytes do not match the declared image format."}`.
   - `POST /api/ai/assistant` with an empty message returned `400 {"error":"Invalid assistant request payload."}`.
4. **Browser End-to-End Verification (Headless Chromium, `1440×900`)**:
   - Switched Urdu RTL → English LTR cleanly; verified `0` console errors and `0` warnings.
   - Verified Calculators show inline red validation error (`Enter a valid non-negative number.`) on negative input.
   - Verified My Crops blocks invalid date ranges (`harvest < planting`), saves a new crop with status badge, displays clean updated empty-state copy and untruncated date picker in Crop Calendar & Reminders, and deletes the crop cleanly.
   - Verified Marketplace, Knowledge, and Profile screens render cleanly without invented/fake data and save profile updates locally with confirmation.

## Known Scope Limits & Configuration Still Required

- **Web app vs. Native Android APK**: This workspace builds a responsive React + Vite + Express web app rather than a compiled Kotlin/Jetpack Compose Android APK/AAB (so CameraX, Room, WorkManager, Firebase App Check Play Integrity, and native FCM push notifications are not present).
- **Verified Data Feeds**: Mandi prices, knowledge articles, marketplace listings, and farmer alerts intentionally start empty until an admin (`sikandararain789@gmail.com`) signs in and imports verified CSV rows or publishes entries in the Admin panel.
- **Configuration Before Public Launch**: Confirm `GEMINI_API_KEY` is configured in production environment secrets, verify Open-Meteo licensing if monetizing commercially, and configure an approved payment provider if online marketplace payments are added later.
