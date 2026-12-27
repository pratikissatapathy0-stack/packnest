# PackNest — Shared Family Packing Lists

A warm, mobile-first progressive web app (PWA) for family packing lists — featuring a comprehensive **Master List**, composable **Trip Sub-List Templates** (*Home Visit*, *Beach*, *Mountain*, *Short Trip*, *Long Trip*, *International*), a dedicated **Toddler (1–3 yrs)** packing section, family member assignments, bag tags, offline support, and optional real-time multi-device sync via Firebase Firestore.

## Features

- **Family room sharing (no sign-ups):** Share a 6-character room code or invite link (`?room=CODE`) with family members.
- **Pre-loaded Master List (184 items):** Everyday clothing, documents & money, toiletries, health/first aid, tech, beach, mountain, home visit gifts, travel comfort, and a dedicated **Toddler (1–3 yrs)** section (57 items: diapers/pull-ups, potty gear, sippy cups, snacks, sleep comfort, travel gear, quiet toys).
- **Composable Trip Templates:** Combine tags like *Beach + International + Long Trip + Toddler* and set trip days — quantities like outfits and diapers auto-scale!
- **Save back to Master List:** Add custom items during any trip and optionally save them to the Master List for future trips.
- **Smart Grouping & Filters:** Filter by family member, bag tag (*Carry-on*, *Checked Bag*, *Diaper Bag*, etc.), or status (*To Pack* / *Packed*). Group by **Category**, **Bag**, or **Person**.
- **WhatsApp-ready Export & Print:** Copy a clean plain-text checklist or print straight from the browser.
- **Offline-ready PWA:** Works on flights and weak hotel Wi-Fi via service worker caching + IndexedDB/localStorage persistence.

## Run Locally

```bash
npm install
npm run dev
```

Without Firebase env vars, PackNest runs seamlessly in **Local Mode** (saved on device, with instant cross-tab sync when you open the invite link in another tab).

## Free Cloud Deployment (Real-Time Family Sync)

### 1. Create a free Firebase project (for real-time sync)
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a free project (Spark plan).
2. Enable **Firestore Database** (start in production mode, any region close to you).
3. In Firestore **Rules**, paste the contents of `firestore.rules` and publish.
4. Go to **Project Settings → General → Your apps → Web (`</>`)**, register an app, and copy the `firebaseConfig` values.

### 2. Deploy the frontend (pick Vercel, Netlify, or Firebase Hosting)

**Option A: Vercel (recommended, ~2 minutes)**
1. Push this repo to GitHub.
2. Import it in [Vercel](https://vercel.com/).
3. Add these Environment Variables from your `firebaseConfig`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
4. Click **Deploy**. Share your app's `?room=CODE` invite link with family!

**Option B: Netlify**
Same steps in [Netlify](https://www.netlify.com/) — `netlify.toml` is already configured.

**Option C: Firebase Hosting**
1. Copy `.env.example` to `.env` and fill in the 6 `VITE_FIREBASE_*` keys.
2. Run:
   ```bash
   npm run build
   npx firebase-tools login
   npx firebase-tools init hosting # choose existing dist/ folder, SPA = yes
   npx firebase-tools deploy
   ```
