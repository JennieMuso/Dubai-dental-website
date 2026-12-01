# Nacre Dental: Astro + Sanity

The public site is built with Astro. English is the default at `/`; Arabic is at `/ar/`. The language switcher points to the matching page, and Arabic pages use right to left layout.

## Sanity editor

- Project: `wcp4aqz7` (Nacre Dental), dataset: `production`
- Hosted Studio: https://nacre-dental-jane.sanity.studio/
- The Studio schema is managed in Sanity; `sanity.schema.txt` records the deployed declaration. It has `sitePage` documents for each language and page, plus one `siteSettings` document per language for shared navigation labels.
- All 36 page documents and both settings documents have been imported and published as initial demo content.
- To fix Arabic spelling, open the Arabic page in Studio, find the phrase under **Page text**, change its **Text** field, and publish. The page title and search description are editable in the same document.

Publishing changes the CMS content. The public site is hosted on Cloudflare Pages at https://dubai-dental-website.pages.dev/ and builds from the GitHub `main` branch with `npm run build` and output directory `dist`. A Sanity publish does not currently trigger a Pages build; redeploy from Cloudflare Pages after content edits. A publish webhook and Pages build hook can automate that step when configured.

## Local development

1. Run `npm install`.
2. Copy `.env.example` to `.env`. The Sanity project ID and dataset are already included. Set `PUBLIC_SITE_URL` to the final domain when known.
3. Run `npm run dev` to work on the site or `npm run build` to generate static pages.
4. `npm run seed -- --dry-run` creates a local `sanity-seed.ndjson` export. The live content is already seeded. The `seed` command can recreate missing documents from the bundled content when run in a network-enabled environment with a Sanity editor token in `SANITY_API_TOKEN`.

The original HTML is preserved in `legacy/` during migration. Astro reads the same page markup for both languages through `src/lib/content.ts`, translates the Arabic text from `src/lib/ar-translations.json`, applies Sanity text edits at build time, and rewrites links to Astro routes. This keeps the section order, images, and components in sync. This workspace sets `SANITY_OFFLINE_BUILD=1` in its ignored `.env` because direct Sanity API traffic is blocked here; the local build therefore uses bundled demo copy. Remove that setting on a network-enabled host to fetch published Sanity content. A connected build stops if Sanity is unavailable, so it cannot silently deploy stale copy.

The Arabic text is a draft. Have a native speaker review it, especially clinical and legal wording, before launch. Confirm the clinic contact details, clinician profiles, treatment claims, and testimonials. Booking and contact actions currently use phone/email; no appointment backend is connected.
