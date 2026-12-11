# CANAVEDA — Vercel Production Migration Plan

## Original Architecture Summary

### Database: SQLite via `node:sqlite` (DatabaseSync)
- **File**: `data/canaveda.db` with WAL mode
- **Driver**: `node:sqlite` (synchronous, Node.js-specific)
- **Location**: `data/canaveda.db`, `data/canaveda.db-shm`, `data/canaveda.db-wal`
- **Schema** (23 tables, all preserved in migration):
  - `users` — id, name, email, password_hash, role, is_active, last_login_at, created_at, updated_at
  - `sessions` — id, user_id, token_hash, expires_at, created_at, revoked_at, ip, user_agent
  - `media` — id, title, alt_text, description, category, tags, file_name, original_name, mime_type, file_size, width, height, storage_driver, storage_path, url, uploaded_by, created_at, updated_at
  - `media_usages` — id, media_id, entity_type, entity_id, field, created_at (UNIQUE constraint on media_id+entity_type+entity_id+field)
  - `pages` — id, slug, title, subtitle, hero_heading, hero_description, hero_image_id, seo_title, seo_description, og_image_id, status, updated_at, created_at
  - `page_sections` — id, page_id, type, title, subtitle, body, image_id, button_label, button_url, sort_order, is_visible, settings_json, created_at, updated_at
  - `categories` — id, name, slug, type, sort_order
  - `products` — id, name, slug, category, short_description, description, featured_image_id, gallery_json, specifications_json, material_composition, applications_json, related_tech_json, seo_title, seo_description, featured, sort_order, status, created_at, updated_at
  - `fibers` — id, name, slug, short_description, description, featured_image_id, gallery_json, properties_json, applications_json, processing_info, related_products_json, seo_title, seo_description, sort_order, status, created_at, updated_at
  - `technologies` — id, name, slug, short_description, description, featured_image_id, gallery_json, features_json, applications_json, research_info, development_stage, related_products_json, related_research_json, seo_title, seo_description, sort_order, status, created_at, updated_at
  - `applications` — id, name, slug, description, featured_image_id, materials_json, related_tech_json, uses_json, sort_order, status, created_at, updated_at
  - `research_projects` — id, title, slug, description, featured_image_id, development_stage, related_fibers_json, related_technologies_json, related_products_json, status, sort_order, created_at, updated_at
  - `news` — id, title, slug, excerpt, content_json, featured_image_id, gallery_json, category, tags_json, author, published_at, seo_title, seo_description, og_image_id, status, created_at, updated_at
  - `team_members` — id, name, position, bio, image_id, social_json, sort_order, is_visible, created_at, updated_at
  - `inquiries` — id, type, full_name, email, organization, phone, country, inquiry_type, subject, message, status, internal_notes, created_at, updated_at
  - `menus` — id, location, label, url, sort_order, is_enabled
  - `settings` — key, value_json, updated_at
  - `activity_logs` — id, actor_user_id, actor_name, action, module, entity_type, entity_id, metadata_json, created_at

### Indexes:
- `idx_media_usages_media` ON media_usages(media_id)
- `idx_media_usages_entity` ON media_usages(entity_type, entity_id)
- `idx_activity_created` ON activity_logs(created_at DESC)
- `idx_sessions_user` ON sessions(user_id)
- `idx_inquiries_created` ON inquiries(created_at DESC)

### Storage: Local filesystem
- **Directory**: `data/uploads/`
- **Operations**: `fs.writeFileSync`, `fs.unlinkSync` via `storage.ts`
- **URL pattern**: `/api/media/file/${encoded-filename}`
- **Max size**: 8MB
- **Allowed types**: jpeg, png, webp, avif

### Authentication
- **Password hashing**: scrypt (`hashPassword`/`verifyPassword` in `auth-crypto.ts`)
- **Sessions**: SQLite `sessions` table with token_hash, expires_at
- **Cookie**: `canaveda_admin_session`, httpOnly, sameSite=lax, secure in prod
- **Roles**: SUPER_ADMIN, CONTENT_ADMIN, EDITOR
- **Admin seed**: `.env` configured email/password/name
- **Bootstrap**: `bootstrapCms()` ensures seed admin on first load

### API Routes (all under `/api/admin/` and `/api/`):
- `GET/POST /api/admin/login` — admin authentication
- `POST /api/admin/logout` — session clear
- `GET/POST /api/admin/users` — list/create users (role-protected)
- `GET/POST /api/admin/media` — list/create media (multipart/form-data upload)
- `GET/POST /api/admin/entities[/:entity][/:id]` — CRUD for fibers, technologies, applications, news, teams, menus
- `POST /api/inquiries` — contact/partnership form submissions
- `GET/POST /api/media/file/[filename]` — local file serving

### Frontend Pages (App Router):
Home, About, Natural Fiber Platform, Technology & IP, Products, Applications, R&D Lab, Privacy Policy, Terms, Contact, Admin login/protected, Dynamic detail pages

### Key Design Elements Preserved:
- Tailwind CSS with custom color palette (forest, cream, sand, botanical, offwhite, cream/beige)
- lucide-react icons
- Manrope + Inter fonts
- Reveal animations, rise/fade classes
- SiteChrome layout (Header + MobileNav + Footer + BackToTop)
- Next/image for optimized image loading
- PageHero component

---

## Architectural Changes

### 1. Database: SQLite → Neon PostgreSQL
- **Driver**: `@neondatabase/serverless` (serverless-compatible pg client)
- **Connection**: `POSTGRES_URL` (or `DATABASE_URL`) environment variable
- **ORM**: Raw SQL queries adapted from existing `node:sqlite` patterns
- **Pooling**: Single connection per request (serverless-friendly), `async/await` only
- **Migration**: Export SQLite data → import to PostgreSQL via repeatable script
- **Compatibility**: Remove all `node:sqlite` imports, `require("node:sqlite")`, synchronous DB calls

### 2. Storage: Local filesystem → Vercel Blob
- **Driver**: Vercel Blob Storage (`@vercel/blob`)
- **Upload**: Server-side only, never expose Blob tokens to browser
- **URL**: Private Blob URLs, stored in PostgreSQL `media.storage_path` and `media.url`
- **Metadata**: `file_name`, `original_name`, `mime_type`, `file_size`, `width`, `height`, `tags`, `category` stored in PostgreSQL
- **URL pattern**: Vercel Blob public/private URLs stored in `media.url`
- **Migration**: Existing local files uploaded to Vercel Blob; URLs stored in DB

### 3. Auth: Preserve behavior, move to PostgreSQL
- Same scrypt password hashing (kept in `auth-crypto.ts`, just moves from SQLite to PostgreSQL users table)
- Same session cookie behavior
- Same role hierarchy
- Same admin seed flow

### 4. Runtime: Remove `node:sqlite` and local fs
- All `import fs from "node:fs"` → replaced with Vercel Blob operations
- All `import path from "node:path"` → kept where needed, not fs operations
- All `require("node:sqlite")` → replaced with `@neondatabase/serverless`
- Runtime directive: remove `runtime = "nodejs"` where no longer needed, or keep for compatibility

### 5. Environment Configuration
- `NEON_DATABASE_URL` or `DATABASE_URL` — PostgreSQL connection (Neon)
- `AUTH_SECRET` — session signing secret
- `ADMIN_SEED_EMAIL` — initial admin email
- `ADMIN_SEED_PASSWORD` — initial admin password
- `VERCEL_BLOB_TOKEN` — Vercel Blob authentication
- `VERCEL_BLOB_STORAGE_ID` — Blob storage ID
- `STORAGE_DRIVER` — `local` or `vercel-blob` (default `vercel-blob` after migration)

### 6. Files Affected
- `src/lib/cms/db.ts` — Complete rewrite: SQLite → Neon PostgreSQL
- `src/lib/cms/schema.ts` — Convert initDb() to PostgreSQL CREATE TABLE IF NOT EXISTS
- `src/lib/cms/media.ts` — Replace `saveBufferAsFile`/`deleteLocalFile` with Vercel Blob; update all file operations
- `src/lib/cms/storage.ts` — Replace local file functions with Vercel Blob
- `src/lib/cms/users.ts` — Update DB queries for PostgreSQL
- `src/lib/cms/auth.ts` — Update DB queries for PostgreSQL
- `src/lib/cms/admin-entities.ts` — Update DB queries for PostgreSQL
- `src/lib/cms/repo.ts` — Update DB queries for PostgreSQL
- `src/lib/cms/auth-crypto.ts` — Keep as-is (scrypt works in Node.js runtime)
- `.env.example` — Add Neon DB, Vercel Blob vars
- `.env` — Update with new vars

### 7. Data Migration
- **SQLite → PostgreSQL script**: Read existing `canaveda.db`, extract all records, insert into PostgreSQL
- **Existing uploads**: Upload to Vercel Blob, store URLs in new DB
- **Seed admin**: Re-run with new environment vars
- **Repeatable**: Migration script can re-run safely (INSERT OR REPLACE / upsert patterns)

### 8. Vercel Serverless Compatibility
- No `node:sqlite` imports
- No `fs.writeFileSync` / `fs.unlinkSync` for permanent storage
- `/tmp` used only for temporary file processing during upload
- All DB operations async/await with `@neondatabase/serverless`
- No long-running processes
- Connection pooling handled by neon serverless driver (short-lived connections per request)
- API routes work in Vercel serverless execution model

### 9. Security
- All secrets (DB connection string, Blob token) server-side only, via environment variables
- No database connection strings in browser
- Blob upload authorization via signed server calls
- Same password hashing (scrypt)
- Same session cookie security (httpOnly, sameSite, secure)
- Same CSRF protections (Next.js built-in)
- Same input validation

### 10. Performance
- Efficient pg queries with proper WHERE clauses
- Pagination already present in list functions (limit/offset)
- Image optimization via Vercel Blob + Next/image
- Connection pooling: each request gets a connection, returned after
- No duplicate requests
- Preserve existing caching correctness

### 11. Testing & Validation
- TypeScript checks: `npx tsc --noEmit`
- ESLint: `npx eslint`
- Production build: `next build`
- DB connectivity: test PostgreSQL connection
- Auth tests: login/logout flow
- Admin authorization: role-based access
- CRUD tests: create/read/update/delete for all entities
- API route tests: all endpoints
- File upload tests: upload to Vercel Blob
- File retrieval/deletion: verify URLs in DB
- Form validation: ContactForm, PartnershipForm
- Mobile responsive: existing CSS

### 12. Vercel Deployment Preparation
- Build command: `next build`
- Output: `standalone` (for Vercel serverless)
- Environment variables documented in `.env.example` and Vercel dashboard
- GitHub integration: connect repo, set env vars in Vercel
- Custom domain: `app.astranovaint.com` via Cloudflare
- No PM2, no Nginx, no VPS needed

### 13. Rollback / Recovery
- Original `data/canaveda.db` preserved throughout
- Migration script is repeatable (upsert/INSERT OR REPLACE patterns)
- Original uploads in `data/uploads/` kept until migration verified
- Recovery: repoint `DATABASE_URL` to original SQLite if needed
- Never delete source data automatically

### 14. Limitations / Open Questions
- Unsplash images remain as external CDN (no change needed)
- Some image URLs reference local `/api/media/file/` paths — these will change
- Blob URL format differs from local file paths — frontend references need updating
- Migration requires valid Neon PostgreSQL and Vercel Blob credentials
- Some edge cases in media replacement (replaceMediaFile) need Vercel Blob adaptation

---

## File Change Summary

### New Files to Create:
1. `migration-import-sqlite-to-postgres.mjs` — One-shot migration script
2. `migration-export-sqlite-data.mjs` — Export SQLite data for migration
3. `vercel-blob-upload-existant.mjs` — Migrate existing uploads to Vercel Blob

### Modified Files:
1. `src/lib/cms/db.ts` — Replace SQLite with Neon PostgreSQL
2. `src/lib/cms/schema.ts` — Convert schema to PostgreSQL
3. `src/lib/cms/media.ts` — Replace local file ops with Vercel Blob
4. `src/lib/cms/storage.ts` — Replace local storage with Vercel Blob
5. `src/lib/cms/users.ts` — Update for PostgreSQL
6. `src/lib/cms/auth.ts` — Update for PostgreSQL
7. `src/lib/cms/admin-entities.ts` — Update for PostgreSQL
8. `src/lib/cms/repo.ts` — Update for PostgreSQL
9. `.env.example` — Add Neon DB, Blob vars
10. Various API routes — minor query adaptations

### Unchanged Files (preserved as-is):
- All frontend React components
- Tailwind CSS config
- Next.js config
- Types definitions
- Page UI components
- Forms (ContactForm, PartnershipForm)
- lucide-react icons
- Image optimization via Next/image (remote patterns stay)