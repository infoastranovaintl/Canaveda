# CANAVEDA Live Website QA Report

**Project:** `C:\Project\canaveda`  
**URL tested:** `http://localhost:3000/` (local Next.js dev server running)  
**Date:** 2026-12-07  
**QA mode:** Inspection/testing only — **no source files modified, no dependencies installed, no redesign, no backend changes**.

## Scope / Method (what was actually used)
- **Live HTTP inspection (running site):** PowerShell `Invoke-WebRequest` against local server for route status, titles, HTML structure, links, image refs, forms/buttons presence.
- **Browser automation (available, limited):** Microsoft Edge headless (`msedge.exe --headless=new --screenshot ...`) used to open pages and capture viewport screenshots. No interactive DOM automation (no Playwright/Puppeteer installed).
- **Image availability check:** HTTP HEAD requests to Unsplash image URLs referenced by rendered pages (sampled) and source URL audit.
- **Code audit (read-only):** checked for Unsplash/placeholder usage and known implementation patterns (mailto fallback, no backend).
- **Not available / not run:** interactive click/type/submit browser session, DevTools console/network capture, real responsive interaction testing, Lighthouse, screen-reader audit, visual pixel comparison to reference JPEGs.

## Artifacts
Screenshots saved to: `C:\Project\canaveda\QA-REPORT\screenshots\`
- `desktop-home-full.png`, `desk-home.png`, `laptop-1366-home.png`, `tablet-768-home.png`, `mobile-390-home.png`, `mobile-360-home.png`
- Page screenshots: `desk-about.png`, `desk-natural-fibers.png`, `desk-technology.png`, `desk-products.png`, `desk-applications.png`, `desk-rd-lab.png`, `desk-commercialization.png`, `desk-partnerships.png`, `desk-news.png`, `desk-contact.png`
- Detail/edge screenshots: `desk-product-hemp-yarn.png`, `desk-product-hempcrete.png`, `desk-tech-hemp-plastic.png`, `desk-tech-food-ingredients.png`, `desk-news-article.png`, `desk-404.png`
- Mobile page screenshots: `mobile-390-products.png`, `mobile-390-contact.png`, `mobile-390-news.png`, `mobile-390-partnerships.png`

> Note: headless Edge `--screenshot` captures the visible viewport (not full-page stitched screenshots).

## A–H Findings (Summary)

### A. Visual Inspection (Homepage sections)
**NOT FULLY TESTABLE by this agent** (image viewing not supported in this model; no visual diff tool). Screenshots were captured for human review. Structural HTML checks passed (hero/about/platform/tech/products/applications/pipeline/partnership/footer content present in rendered home HTML).

### B. Page Inspection (all 11 pages + dynamic + invalid)
All requested pages returned HTTP 200 with expected titles. Dynamic detail pages tested returned 200. Invalid route returned 404 with “Page not found / Go Home”.

### C. Responsiveness
Viewport screenshots captured for 1440x900, 1366x768, 768x1024, 390x844, 360x800 (home) and 390x844 (products/contact/news/partnerships). No automated overflow measurement possible; visual confirmation requires human review of screenshots. Mobile menu interaction not interactively tested.

### D. Functional Testing
**Partially testable without interactive browser automation.** Route/navigation targets resolve (HTTP 200). Filter/search/form controls exist in rendered HTML. Actual click/type/filter wheel interaction, mobile menu toggle, and form validation UX were **not interactively executed**. No real emails/submissions sent.

### E. Image Audit
Rendered pages show no missing `alt` attributes on `<img>` tags (sampled all main pages). Unsplash images are used across site (external dependency/placeholders by design/data). All sampled rendered Unsplash URLs returned HTTP 200. Relevance/quality/cropping requires visual human review.

### F. Technical Audit
No server-side 500s observed during tested route crawl (all tested routes returned 200/404 as expected). Sitemap/robots returned 200. Console/network/runtime errors not capturable with current toolchain; marked NOT TESTED where applicable.

## Detailed QA Table

| Page/Feature | Status | Problem | Recommended Fix |
|---|---|---|---|
| Home `/` | PASS (HTTP/structure) | Visual match to reference not visually verified by agent | Human visual QA against `public/images/homepage-ref.jpeg` at 1440/1366/768/390/360 |
| About `/about` | PASS (HTTP/structure) | Visual spacing/typography not visually verified | Manual visual review; adjust section spacing if needed |
| Natural Fiber Platform `/natural-fibers` | PASS (HTTP/structure) | Fiber images are Unsplash placeholders, not Canaveda-owned assets | Replace with verified/licensed Canaveda fiber photos |
| Technology & IP `/technology` | PASS (HTTP/structure) | External Unsplash images; visual card alignment not pixel-verified | Replace placeholders with real R&D/material images; visual QA |
| Products `/products` | PARTIAL | Page loads (200), filter/search controls present (7 buttons incl. categories/search UI context); interactive filtering/search behavior not clicked/tested in browser | Run Playwright/UI manual test: click each category, type search, clear search, keyboard use |
| Applications `/applications` | PARTIAL | Page loads (200), wheel markup/content present; interactive wheel click/state change not tested | Manual/Playwright test clicking all 8 wheel items and “Explore {app}” links |
| R&D Lab `/rd-lab` | PASS (HTTP/structure) | Visual/layout only screenshot-captured, not human-verified by agent | Manual visual QA |
| R&D to Commercialization `/commercialization` | PASS (HTTP/structure) | Timeline horizontal scroll/overflow on small screens not measured | Test on 360/390 widths for overflow/scroll affordance |
| Partnerships `/partnerships` | PARTIAL | Form exists (1 form, submit button present); validation/submission UX not interactively tested; mailto fallback is external dependency | Manual test invalid/valid states; confirm mailto opens correctly; consider backend endpoint |
| News & Research `/news` | PARTIAL | Page loads, category controls present (9 buttons incl. categories); filter/search interaction not tested | Manual/Playwright test category filters and search input |
| Contact `/contact` | PARTIAL | Form exists (1 form); validation UX and mailto fallback not interactively tested | Manual test required fields/email format/message min length; confirm mailto |
| Header navigation (desktop) | PASS (route resolution) | Actual click behavior/active states only code-observed, not clicked in real browser | Manual click-through all nav links |
| Mobile menu | NOT TESTED | No interactive browser automation to open/toggle menu | Test open/close, link click closes menu, focus/ESC behavior |
| Search (header -> products) | PARTIAL | Search UI exists; products accepts `?q=` (200 for hemp/leather). Header search submit interaction not executed | Manual test submit from header on desktop/mobile |
| Product detail pages (all 12) | PASS (HTTP) | All 12 product slugs returned 200 with correct titles | Visual/content QA for each image relevance |
| Product detail navigation (from listing) | NOT TESTED (interaction) | Links exist; click flow not executed in browser | Manual click from listing cards to detail and back |
| Technology detail pages (all 8) | PASS (HTTP) | All 8 tech slugs returned 200 with correct titles | Visual/content QA per page |
| Technology detail navigation | NOT TESTED (interaction) | Link resolution OK; click flow not executed | Manual click-through |
| News detail pages (all 6) | PASS (HTTP) | All 6 article slugs returned 200 with correct titles | Confirm editorial placeholder replacement plan |
| News detail navigation | NOT TESTED (interaction) | Link resolution OK; click flow not executed | Manual click-through |
| Applications wheel interaction | NOT TESTED | No interactive browser automation | Manual test all 8 selections + deep-link `#` anchors |
| Commercialization timeline | PARTIAL | Rendered (HTTP/structure); horizontal overflow/scroll usability not measured | Manual small-screen test |
| Contact form validation | NOT TESTED (interactive) | Form present; no submit/validation interaction performed (must not send real email) | Test empty submit, invalid email, short message, valid mailto trigger blocked before send |
| Partnership form validation | NOT TESTED (interactive) | Form present; no submit/validation interaction performed | Test required fields, invalid email, short message, mailto trigger |
| Footer links | PASS (route resolution) | Social links point to generic platform URLs (placeholder) | Replace with official Canaveda social URLs |
| 404 page | PASS | Invalid route returns 404 with “Page not found” and “Go Home” | None |
| Sitemap | PASS | `/sitemap.xml` returns 200 (application/xml) | Validate in Search Console after deploy |
| Robots | PASS | `/robots.txt` returns 200 (text/plain) | Validate after deploy domain confirmed |
| Image alt attributes | PASS (sampled rendered pages) | No missing `alt` attributes detected on rendered main pages | Continue enforcing alt text for new assets |
| Unsplash/external images | EXTERNAL DEPENDENCY / PARTIAL | Site uses Unsplash images (by current data); external dependency and may not match real Canaveda assets exactly | Replace with licensed/owned Canaveda photography; keep alt/cropping QA |
| Broken images (sampled) | PASS (sampled) | 20 home image URLs returned 200; detail page image URLs sampled returned 200 | Run full crawl in browser network tab for all pages/assets |
| Console errors | NOT TESTED | No DevTools console capture in this environment | Open DevTools Console on each page and record errors/warnings |
| Network/failed requests | PARTIAL | HTTP route checks passed; full browser asset/network waterfall not captured | DevTools Network audit (disable cache) |
| Accessibility | NOT TESTED | No axe/Lighthouse/screen-reader run | Run Lighthouse + axe; keyboard-only and screen-reader checks |
| Performance | NOT TESTED | No Lighthouse/Web Vitals run | Run Lighthouse/CrUX/WebPageTest |
| Metadata | PASS (sampled) | Titles present on tested pages; OG/canonical depth not fully audited | Audit meta description/OG/image/canonical per route |
| Next.js image usage | PASS (code/structure observation) | Runtime optimization behavior not profiled | Confirm `next/image` sizes/loading on slow network |
| Horizontal overflow (all required viewports) | NOT TESTED (measured) | Screenshots captured but no DOM overflow measurement/visual sign-off | Manual/automated check for `scrollWidth > clientWidth` at 1440/1366/768/390/360 |

## 1. Implemented Features (from live/code inspection)
- Multi-page Next.js App Router site with 11 main pages + dynamic detail pages + 404.
- Sticky header, nav links, search UI, CTA, footer, responsive layout structure.
- Homepage sections: hero, about/values, natural-fiber platform, technology/IP, featured products, applications wheel, pipeline, partnership CTA.
- Product/technology/news data-driven pages and dynamic detail routes.
- Product filters/search UI and news filters/search UI.
- Contact and partnership forms with client-side validation and mailto fallback (code-observed).
- Sitemap.xml and robots.txt.
- Local logo asset and Unsplash remote image configuration.

## 2. Actually Tested Features
- Live server route responses/status codes for all main pages, all product slugs, all technology slugs, all news slugs, and invalid 404 route.
- Page titles on route crawl.
- Rendered HTML structural markers (h1/nav/footer/buttons/forms) on main pages.
- Rendered image `alt` attribute presence on main pages.
- Unsplash image URL reachability (sampled rendered URLs, HEAD 200).
- Sitemap/robots HTTP responses.
- Headless Edge screenshot capture for desktop/mobile/tablet viewports and key pages.

## 3. Broken Features
- **No confirmed broken routes/images (in tested scope).** 
- **Potential runtime issue observed historically in dev log provided by user:** prior `webpack_modules/moduleId` chunk error and missing `/_next/static/*` 404s before cache cleanup; not reproduced in this QA crawl after server was already running. Treat as **environment/cache stability risk**.

## 4. Features Requiring External Services / Dependencies
- Unsplash image CDN (all remote images).
- Social links (LinkedIn/Instagram/YouTube placeholders).
- Email client handoff for contact/partnership form `mailto:` fallback.
- Real company contact details/address/phone (placeholders).
- Production domain/hosting for canonical/SEO final validation.

## 5. Visual Improvements (recommended)
- Replace Unsplash placeholders with real Canaveda-owned photography (fiber, lab, products, applications).
- Verify hero/product card cropping on 360/390 widths (faces/material textures can crop awkwardly).
- Validate typography scale and line lengths on small screens for long headings.
- Confirm Applications wheel labels do not overlap on narrow devices.
- Ensure consistent CTA/button widths and spacing in mobile stacked layouts.
- Add real social/profile URLs or hide icons until official links exist.

## 6. Critical Bugs
- **No critical functional blocker confirmed** in HTTP route/render smoke test.
- **High-risk dev stability issue (previously seen):** stale `.next` cache causing chunk/module runtime errors and missing static assets. Mitigation: clean `.next` when dev assets mismatch.

## Severity-Ranked Problems / Risks
1. **High – Dev cache/chunk instability (historical, reproducible pattern):** missing `/_next/static` chunks and webpack runtime error in user log. Fix: stop dev, delete `.next`, restart; avoid mixed stale dev sessions.
2. **Medium – Interactive behaviors unverified:** mobile menu, filters, wheel, search submit UX, form validation UX. Fix: run Playwright/manual QA.
3. **Medium – External image dependency / placeholder content:** Unsplash images + placeholder contact/social data. Fix: replace with owned assets and official details.
4. **Medium – No console/network/accessibility/performance audit evidence:** Fix: run DevTools + Lighthouse + axe.
5. **Low – Viewport overflow not measurement-verified:** screenshots only. Fix: DOM overflow checks at required breakpoints.

## Prioritized Recommended Corrections
1. Run interactive browser QA (Playwright) for nav, mobile menu, filters, search, wheel, forms, and deep links; capture console/network logs.
2. Add an automated responsive overflow check (`document.documentElement.scrollWidth <= clientWidth`) for 1440x900, 1366x768, 768x1024, 390x844, 360x800.
3. Replace Unsplash placeholders and placeholder contact/social details with official Canaveda assets/data.
4. Run Lighthouse (performance/accessibility/SEO/best practices) on home/products/contact.
5. Add/confirm keyboard focus states and form error announcements (accessibility).
6. Keep a clean-dev recovery note in README: delete `.next` on chunk mismatch errors.

## Strict Rule Compliance
- No source files modified.
- No redesign or backend changes made.
- No dependencies installed.
- No real emails or real business enquiries submitted.
- Tests not executed were marked NOT TESTED/PARTIAL.
