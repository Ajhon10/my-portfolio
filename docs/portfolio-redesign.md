Current platform: integrated Vue + Workers + D1. Original design notes below describe earlier implementation history; see cloudflare-unified-architecture.md for the approved migration.

## Photography gallery and project image viewer — December 1, 2026

The home page keeps the first four published photos in CMS display order. A
**View more photos** link appears when additional photos are available and
opens `/photography`. The dedicated page loads the published collection in
batches and offers category filters and individual photo viewing. The home
section remains available at `/#photography`.

Project thumbnails use equal-width, top-aligned previews. Enlarged images fill
the shared modal body at their original aspect ratio. Tall screenshots scroll
inside the modal, with its title and close button always in view.

Local Chrome checks at 1440 px and 390 px verified equal image widths and a
stationary modal header while the image body scrolled. A 101-photo fixture
verified the home preview limit, gallery pagination and filtering, and draft
exclusion. The tests used isolated D1 data.

## Connection status and floating navigation — November 25, 2026

A global status bar sits above the page header. It remains visible while the
browser is offline with "You're offline. Please check your internet connection."
After reconnecting it shows "You're back online." for four seconds, then clears.
A new offline event cancels any pending reconnect dismissal. The initial online
load is quiet. The live status works across public, login, admin and client
layouts and wraps at mobile widths.

Let's connect now sits in the right-hand header controls immediately beside the
sun/moon toggle. At the narrowest widths it keeps an accessible mail button
instead of forcing the header to overflow.

A Back to top button appears near the page bottom, centered above the chatbot
icon with a gap between them. It hides while chat is open. Scrolling respects
reduced motion, returns focus to the logo, and removes the button at the top.

## Owner photography and animated theme icons — November 25, 2026

Four supplied originals are bundled at `/seed/photography/<original-filename>.jpg`
and seeded through the existing `database/seeders/data/photography.csv`, in the supplied order:
Sorsogon Capitol Park, Makati City, Sorsogon City, and Rompeolas, Sorsogon City.
The seed includes truthful captions, descriptive alt text, locations, categories,
display order and published status. The JPEG bytes and existing seed filenames
are preserved. These records remain editable through Photography administration;
repeat seeding preserves customized/removed records. Bundled assets are served
by Static Assets rather than occupying the D1 upload budget.

`ThemeSelect.vue` retains its filename and now renders an icon-only toggle with
standard SVG sun/moon shapes, an accessible name, pressed state and action title.
The sun represents Light and the moon represents Dark. Icons rotate/fade during
changes alongside the existing surface-color transition. Reduced motion makes
both immediate. The public control sits beside Menu at narrow widths and stays
outside the expandable navigation; the admin header uses the same component.

## Viewer controls and theme labels — November 25, 2026

The header selector is now labelled Light mode / Dark mode. Light remains the
default; choices made in the new selector are preserved. Legacy light/dark
storage values start with the new Light default. The internal Primary/Secondary palette tokens and filenames are
retained. Explicit changes animate surface, text, border and shadow colors for
280 ms, with no startup animation and immediate changes for reduced motion.

Game mode now sits next to the current viewer label in the hero, on desktop and
mobile. Its state still belongs to the public layout so the overlay and Exit
action remain synchronized. Live presence counts distinct visitor sessions,
including the current visitor: a total of five displays "You and 4 others are
currently viewing"; two displays "You and 1 other are currently viewing"; one
displays "You are currently viewing". Disconnected counts are not presented as
current. The metadata row wraps at narrower widths.

The production public-content snapshot now lives in CSVs beside the original
seed files; see README.md for counts, scope and media-link behavior.
The seeded portrait now uses a byte-identical same-origin source asset for canvas
reads, restoring the actual particle drawing and pointer scatter locally. The
rendering, sampling and scatter physics remain unchanged. When another linked
portrait cannot be read into canvas from another origin, the saved
image remains visible as a static preview and the caption reflects that state.

## Primary / Secondary themes and shop — November 25, 2026

The default Primary theme uses white surfaces, blue actions and navy text. The
previous navy portfolio is available as Secondary. Both share the existing
typography, composition and interactions; the selector replaces the former
light/dark control in the public navigation and admin header. The selection is
saved in `portfolio_theme`; legacy light/dark values move to Primary. The initial
HTML applies the saved theme before Vue renders. Public sections, galleries,
gears, forms and administration use shared theme colors.

The logo mark is a stroked SVG code symbol. Explore my work uses a folder and
Let's talk / Let's connect use an envelope. These reusable SVGs have fixed
viewboxes and inherit color, so mobile and desktop do not rely on font glyphs.

`/shop` is a public catalog with category filters, search, paged products,
image/video galleries, optional price labels and external purchase links.
Inquire about this opens the existing contact form with the product name and
shop link prefilled. The owner selected inquiry plus optional external purchase
links; checkout, payment processing and order fulfillment are outside this change.

`/admin/shop` lets OWNER/ADMIN create, rename and remove categories, assign up
to ten categories per product, manage draft/published products, and select
multiple images/videos for upload. Save a product before uploading its gallery.
Each media item has an editable description and order; the first item in order
is the cover. Upload results identify individual failures and retain successful
uploads. Removing a product soft-deletes it; gallery/file removal follows the
existing retained-upload workflow. Categories attached to active products cannot
be deleted. Empty, loading, error and filtered-empty states are included.

# Portfolio redesign

## Admin home visual, project curation and shop cards — November 25, 2026

Admin → Dynamic Settings → Home page → Home visual selects Particles, Portrait,
or 3D model for every visitor. Save publishes the choice; visitor storage no
longer overrides it. The model URL and accessible description are independently
editable. The preview uses the current drafts. The original particle settings
and directional portrait uploads remain available.

The free, pinned `@google/model-viewer` viewer loads in a separate chunk only
for a model or its admin preview. It supports pointer/keyboard rotation,
preserves page scrolling, and does not auto-rotate. A failed load shows the
portrait. The bundled 66 KB GLB is original procedural geometry referencing
Jhon's bundled portrait: tousled black hair, warm skin, light facial hair and
a white polo with red collar/accent. Its pose and lower body are illustrative;
it is a stylized sample, not an exact reconstruction. Regenerate with
`python scripts/generate-figurine.py`; no image upload or generation account is
required. The source portrait and model live in `public/seed/`.

For a closer likeness, a model artist can refine it in
[Blender](https://www.blender.org/) and export GLB. Optional image-to-3D services
include [Meshy](https://docs.meshy.ai/en/webapp/image-to-3d) and
[Tripo](https://www.tripo3d.ai/product-doc/model-generation/image-to-3d).
Multiple angles provide more reference information than this one portrait;
Meshy's [multi-view workflow](https://help.meshy.ai/en/articles/12634481-how-to-use-multi-view)
accepts additional angle images. Neither service was installed, paid for, or
sent the owner's photo. A public HTTPS GLB needs CORS enabled. The web viewer
is already installed; no additional website plugin is required.

Migration 0010 adds project employment attribution and bounded sales/rating
fields. Migration 0011 is the requested one-time curation: only DEOS, PDEA and
OADR remain featured, classified Web Application and attributed to WWC Yellow
Bumblebee Corp. The CSV reflects those choices for new installs. Fields remain
editable in admin. Category badges use white text on a dark opaque background
in both themes. Back-to-top now appears after 320 px of scrolling. The footer
is no longer hidden by reveal animations, hidden sections are re-observed after
navigation, and the final section/footer spacing is reduced.

Shop cards show an image, title, price, sold count and rating. Their descriptions,
gallery, downloads, inquiry and optional purchase actions open at `/shop/:id`.
The listing uses the first image in gallery order, with a bag placeholder for
items without images; detail galleries retain videos. Mobile shows two cards
per row, desktop three. Sales and ratings are owner-maintained verified totals,
not checkout tracking or a review collection system. Existing items start at
0 sold and No ratings yet. Admin cannot save a rating average without its
count or a negative/fractional sold count. No production sales/reviews were
invented. See [model-viewer](https://modelviewer.dev/) for the viewer API.

## Portrait contrast and shop subcategories — November 25, 2026

Light-mode particles now use dark photo features as blue ink, rather than
emphasizing the bright background. Larger, heavier character strokes and a
stronger opacity curve make the face clearer. Dark mode retains light-feature
shading in the theme's blue. A theme observer repaints the canvas immediately,
including when reduced motion stops animation. Scatter physics and sampling
positions remain unchanged.

The shop now has two category levels. Parent chips select the collection; a
second labelled chip row narrows it to a child, with All in this category as the
reset. Changing parent clears the child filter. Both rows wrap on narrow screens.
Product labels show complete paths such as Clothing → Kids, keeping the two
Kids groups distinct. Admin uses a parent selector for category creation and
grouped product checkboxes. Selecting a child includes its parent; clearing a
parent clears its children. Existing form, loading, error and inquiry flows remain.

Reference: https://www.gazijarin.com/ / character portrait interaction and personal editorial presentation, implemented with original blue styling.

## Setup
In portfolio-server run `npx prisma generate`, `npx prisma migrate deploy`, then `npm run build`. The migration adds photography and the three WWC projects without deleting other projects or replacing uploaded project images. Existing records with a matching canonical slug receive the requested contribution descriptions. All remain editable through Projects. Fresh seeds include the projects too.

## Content management
- Dynamic Settings → Home page accepts a transparent PNG/WebP up to 8 MB for the blue text particle artwork. The browser provides a live hover preview and spacing and strength controls. Use images that already have a transparent background. External image URLs need CORS permission. Uploaded assets use the API origin.
- Photography: upload JPEG/PNG/WebP; set title, accessible image description, caption, location, category, order, and published status. New photos default to draft. Public endpoints expose only published, non-deleted photos. Admin list and mutations require OWNER/ADMIN. Delete removes the gallery record from view and retains the uploaded file.
- A generic bust appears until a personal portrait is uploaded. No stock photography is presented as the owner's work.
- Reduced motion renders a static portrait; animation sleeps when settled or offscreen, and touch scrolling is preserved.

## Project attribution
DEOS contributions were checked against commits authored by Jhon Lisley Jeresano: user manuals (23d72dd, 2aee3f9, 9542a57), PDFs (2487398, 6a5843f), spatial analytics (9c2e1f8, f3087a1, dab86eb), ownership transfer (6cf3307, 73e9e1e), admin submissions (ca0ef8e), search (1c318cd, cf1646b). PDEA/OADR scope follows the owner's description. PDEA explicitly credits the Unity app to other developers and the website/integration to Jhon.

## Manual checks
Verify desktop/mobile home, particle scatter and recovery, reduced motion, portrait save/reload, photography draft visibility, category filters, dialog keyboard dismissal, edit/delete/order, and all three project detail pages.

## Verification results (local)
Both application production builds passed. Backend Jest: 2 suites, 13 tests passed. Headless Chrome confirmed desktop (1440px) and mobile (390px) navigation without overflow or page errors, all three project details, anonymous/client access restrictions, photography upload/create/edit/publish/delete and draft privacy, gallery dialog Escape handling, transparent portrait upload/save/reload, mouse interaction, and reduced motion. Temporary accounts and media were cleaned up; the original hero photo setting was restored. Local database migrations were applied; production deployment is not performed.

## Single-page and assistant update

This update moved the public sections to `/` with `#hero`, `#projects`, `#about`, `#tech`, `#experience`, `#certifications`, `#photography`, and `#contact` anchors. Project cards expand details on the page using `/?project=<slug>#projects`. Legacy `/projects` and `/projects/:slug` URLs redirect to the matching section. Admin and client authentication routes remain separate.

Dynamic Settings → Branding → Website Favicon accepts ICO (including the image/vnd.microsoft.icon MIME type), PNG, SVG, and WebP up to 8 MB. The icon URL is versioned with the saved timestamp. Saves refresh the active tab, notify other tabs through a storage event, and reload when a tab regains focus.

The assistant uses current published project descriptions (including full contribution boundaries), technologies, experience, certifications, and enabled Q&A. A single shared keyword no longer selects a canned answer. It retains the latest 12 turns, includes the new question once, resolves project follow-ups, asks about ambiguous scope, and does not invent prices or commitments. The new migration adds ten editable Q&A entries and replaces only the original unsupported experience-years seed answer. Knowledge edits are available in Admin > Chatbot AI > Add Q&A.

Configure `OPENAI_API_KEY` in the backend environment to enable model-generated responses; the existing `OPENAI_MODEL` setting is preserved. Without a key or when the API fails, the assistant returns labelled published notes, exact verified Q&A, current contact/availability, or a clarification. Local API-key configuration was empty during verification: real model calls were not exercised. Mocked model tests verify history, public-data selection, failure/truncation fallback, and admin takeover during generation.

The frontend no longer sets `baseUrl`; the relative `@/*` paths mapping remains supported. See the [TypeScript 6 migration notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html) and the [OpenAI prompt engineering guidance](https://developers.openai.com/api/docs/guides/prompt-engineering) used for context separation and grounded answers.

Verification: both builds passed; 25 backend tests across 4 suites passed; changed frontend files passed ESLint. Headless Chrome verified the eight sections, old-link redirects, in-page project details, mobile navigation without horizontal overflow, suggested chat questions, AI-workflow/PDEA answers, follow-up references, actual ICO upload, cross-tab favicon refresh, and reload persistence. Temporary test accounts, conversations, notifications, and icon files were removed; the original favicon setting was restored.
