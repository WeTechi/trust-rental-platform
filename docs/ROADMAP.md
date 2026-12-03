# From demo to production

1. Demo review and approval (partners). Founders agreement, brand name, domain.
2. Production repo layout (monorepo, TypeScript):
   - `apps/web`: Next.js (tenant + landlord web, SSR for listing SEO)
   - `apps/mobile`: React Native / Expo (Android + iOS, shared API client)
   - `apps/admin`: Next.js admin panel
   - `services/api`: NestJS, PostgreSQL + PostGIS, Redis/BullMQ, Meilisearch, S3-compatible encrypted storage
   - `packages/shared`: types, validation, the rental lifecycle state machine
3. Integrations: NID check via an EC-authorised partner, SMS gateway, SSLCommerz/bKash, Google Maps.
4. Environments: staging + production, daily backups, audit log, CI on every PR.
5. Pilot launch target: May 2027 (7 Dhaka areas). Apps in stores: Sep 2027.

The demo's screens and the state flow in `demo/js/app.js` (verifying → landlord → approved → signed → movedin)
are the reference for the production lifecycle.
