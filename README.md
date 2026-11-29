# Influencer Management — JSON local version

This version uses a JSON file for influencer records and a local folder for uploaded images. No MySQL is required.

## Requirements

- Node.js 20 or newer (Node.js 24 recommended)
- npm

## Setup

1. Extract the ZIP and open the folder in VS Code.
2. Install packages:

   ```bash
   npm install
   ```

3. Confirm `.env.development` has the desired local paths.
4. Start:

   ```bash
   npm run dev
   ```

## Open

- Admin dashboard: http://localhost:3000/admin
- Influencer application form: http://localhost:3000/apply
- Health check: http://localhost:3000/api/health
- Published influencers API: http://localhost:3000/api/influencers/public

## Data locations

- Influencer records: `data/influencers.json`
- Uploaded images: `storage/uploads/`

Both locations are local and are created automatically if missing.

## API endpoints

- `GET /api/influencers` — list local shop applications
- `GET /api/influencers/public` — approved and manually published influencers only
- `POST /api/influencers` — multipart form submission; image field name `image`
- `PATCH /api/influencers/:id/status` — JSON body `{ "status": "approved" }`, `"pending"` or `"rejected"`
- `PATCH /api/influencers/:id/display` — JSON body `{ "displayOnStorefront": true }`
- `DELETE /api/influencers/:id` — delete application and its local image

## Architecture and future migration

Business rules live in `src/modules/influencers/influencer.service.js`.
The JSON persistence adapter lives in `src/storage/json.repository.js`.
Image filesystem operations live in `src/storage/local.storage.js`.

When moving to MySQL, implement a MySQL repository with the same methods as `JsonInfluencerRepository` and inject/select it in the service. Controllers and frontend API contracts should not need to change.

When moving to Hostinger, configure persistent paths in the environment. Do not assume deployment-managed source directories preserve uploaded files after redeployment.

## Important limitations

This is for local development and a single demo shop. It is not production-safe for multiple merchants. Before public deployment, implement Shopify OAuth/App Proxy verification, merchant authentication, authorization, CSRF protection, rate limiting, robust image-content validation, backups, and a production database. JSON files are not suitable for concurrent multi-instance production hosting.
