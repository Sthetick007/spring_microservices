# Ola Clone Demo Frontend

React + Vite + Tailwind frontend for the Spring Boot microservices demo.

## Run

```bash
cd frontend
npm install
npm run dev
```

Open these routes:

- User: `http://localhost:5173/rider/auth`
- Driver: `http://localhost:5173/driver/auth`

Demo credentials:

- User: `rider@demo.com` / `password`
- Driver: `driver@demo.com` / `password`

## Backend URLs

Create `.env` from `.env.example` when the backend is ready:

```bash
VITE_USER_API=http://localhost:8081
VITE_DRIVER_API=http://localhost:8082
VITE_BOOKING_API=http://localhost:8083
```

The user service intentionally has no `/api` prefix. Driver and booking services do.

## Switching mocks to real backend calls

Each API function in `src/api/userApi.js`, `src/api/driverApi.js`, and `src/api/bookingApi.js` contains:

- a commented `fetch()` block matching the current Spring controller contract
- an active mock return using `src/lib/mockDb.js`

When the backend is ready, uncomment the real block and remove or comment the mock return inside that function. The page components should not need changes.

User-service login/register can return HTTP 200 with an `error` key, so the UI checks response bodies defensively instead of trusting status codes.

## Real external API

`src/lib/nominatim.js` calls OpenStreetMap Nominatim for pickup/drop autocomplete and reverse geocoding. Everything else is mocked until the backend is ready.
