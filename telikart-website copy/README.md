# TeliKart — Multi-Page B2B Business Community Website

A modern, responsive, **multi-page** marketing website for **TeliKart — A B2B Business Community Platform**, built cleanly with semantic HTML5, modern CSS3, and vanilla JavaScript using the exact official **TeliKart® logo color palette**.

## Brand Colors (Sampled From Official Logo)

- **Deep Brand Navy (`TELI`)**: `#0B2E53` (deep surface `#061A30` / `#041222`)
- **Precision Teal (`KART`)**: `#01B6A6` (accessible light-surface teal `#008A7E`, bright dark-surface accent `#1AD6C5`)
- **Neutrals**: `#FFFFFF`, `#F4F8FA`, `#152B42`, `#4A6075`, `#DEE7EE`

## Pages Included (9 HTML Pages)

| File | Description |
| --- | --- |
| `index.html` | Executive Home page: Hero with interactive network visual, 3-tier architecture overview, About snapshot with brand-matched 3D ecosystem artwork, 7 industry communities preview, and interactive ecosystem value chain map. |
| `about.html` | Project overview, 7 core goals, 3-component platform architecture, and 8 security & privacy pillars. |
| `features.html` | Release 1 core modules, full 16-field business profile specification, smartphone app concept preview (Android/iOS *planned* placeholders), and 8-module Web Admin Panel (Modules A–H). |
| `categories.html` | Live searchable & filterable directory of all 7 business communities with subcategory tags and deep links to `contact.html`. |
| `how-it-works.html` | 4-step quick overview timeline, interactive keyboard-accessible tabs for the 12-step Business Owner flow, 10-step Admin flow, and 9-step Requirement Matching process, plus 6 matching parameters. |
| `roadmap.html` | Release 1 vs. Release 2 comparison cards, full 16-row accessible feature matrix table, estimated 20–22 week delivery phases, and 12-item future product vision. |
| `contact.html` | Editable contact placeholders, inquiry form with URL prefill, accessible `:user-invalid` / `:user-valid` validation (demo-only, no backend), and native accordion FAQ. |
| `privacy.html` | Dedicated editable Privacy Policy placeholder page. |
| `terms.html` | Dedicated editable Terms & Conditions placeholder page. |

## Preview Locally

```bash
cd telikart-website
python3 -m http.server 8765
```

Visit `http://localhost:8765`.

## Important Notes

- Mobile apps (Android & iOS) and Release 2 features are presented accurately as **planned / concept previews**, not yet launched.
- The inquiry form validates locally in the browser and does not send data to a live server.
- Replace placeholder contact information (`hello@yourdomain.com`, `+XX XXXXX XXXXX`, address) and legal pages before production deployment.
