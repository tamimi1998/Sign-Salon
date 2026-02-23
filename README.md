# SIGN SALON Web Experience

Luxury mobile-first bilingual web experience and booking app for SIGN SALON (Kuwait).

## Run locally

```bash
npm install
npm run dev
```

Open:
- `http://localhost:3000` (redirects to English)
- `http://localhost:3000/en` full experience
- `http://localhost:3000/ar` Arabic RTL full experience
- `http://localhost:3000/lite?locale=en` lite fallback

## Key structure

- `app/[locale]/page.tsx`: full 3D immersive scroll experience
- `app/lite/page.tsx`: lite fallback route
- `components/3d/*`: scene, camera rig, ribbon, particles, shimmer helpers
- `components/sections/*`: Hero, About, Services, Gallery, Booking, Contact
- `app/api/availability/route.ts`: slot generation from hours + existing bookings
- `app/api/book/route.ts`: booking validation + in-memory storage
- `lib/services.ts`: services/pricing source of truth
- `lib/durations.ts`: default service durations (minutes)
- `lib/config.ts`: Ramadan toggle, hours, social/contact/map links
- `messages/en.json`, `messages/ar.json`: localized copy

## Edit services and prices

Update `lib/services.ts`.  
The UI and booking forms automatically use this data.

## Edit service durations

Update `lib/durations.ts`.  
Any missing service falls back to `DEFAULT_DURATION_MINUTES`.

## Ramadan mode

In `lib/config.ts`:

```ts
isRamadan: true
```

Effects:
- Contact section shows Ramadan active badge
- Booking availability uses split windows:
  - `12:00 - 17:00`
  - `19:00 - 22:30`

When `isRamadan: false`, booking uses normal window:
- `10:00 - 21:00`

## Lite mode behavior

`/en` and `/ar` run a brief client-side capability check:
- Redirect to `/lite?locale=<locale>` when WebGL is unavailable
- Redirect to `/lite?locale=<locale>` when sampled FPS is too low

Manual toggles:
- Full experience has `Lite Mode` action
- Lite route has `Full Experience` action

## Backend swap guide

Current MVP API uses in-memory storage in `lib/booking-store.ts`.  
To connect a real backend:

1. Replace `addBooking()` and `getAllBookings()` with DB writes/reads.
2. Keep `computeAvailability()` signature, but feed bookings from DB.
3. Keep API contract unchanged:
   - `POST /api/availability` => `{ slots, duration }`
   - `POST /api/book` => `{ booking, confirmation }`
4. Add auth/rate limit if deploying publicly.
