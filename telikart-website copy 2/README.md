# TeliKart — Multi-Page B2B Business Community Website

A modern, animated, **12-page** marketing & interactive product showcase website for **TeliKart — A B2B Business Community Platform**, built cleanly with semantic HTML5, modern CSS3, and vanilla JavaScript using the official **TeliKart® logo color palette**.

## Brand Colors (Sampled From Official Logo)

- **Deep Brand Navy (`TELI`)**: `#0B2E53` (deep surfaces `#061A30` / `#041222`)
- **Precision Teal (`KART`)**: `#01B6A6` (accessible light-surface teal `#008A7E`, bright dark-surface accent `#1AD6C5`)
- **Neutrals**: `#FFFFFF`, `#F4F8FA`, `#152B42`, `#4A6075`, `#DEE7EE`

## Pages Included (12 HTML Pages)

| File | Description |
| --- | --- |
| `index.html` | Executive Home: staged hero choreography, interactive network hub, accessible Pause/Play sector marquee, 3-tier architecture snapshot, About ecosystem artwork, 7 industry communities, and interactive value-chain map. |
| `about.html` | Project overview, 7 core goals, 3-component platform architecture, and security/privacy pillars. |
| `features.html` | Release 1 core modules, 16-field business profile specification, smartphone app concept preview, and 8-module Web Admin Panel (Modules A–H). |
| `product-tour.html` | **Interactive Product Tour**: switch between the Business Owner Mobile App (4 clickable screens) and the Web-Based Admin Panel workbench (4 interactive console views). |
| `ecosystem.html` | **B2B Ecosystem & Value Chain**: interactive 6-role radial network map, Release 1 Assisted Matchmaking Flow Simulator, and Bento value-pillar showcase. |
| `architecture.html` | **Tech & Security Blueprint**: proposed software stack (`React Native`, `React.js`, `Node.js & Express.js`, `MySQL`, `Firebase FCM`, `OTP Auth`, `AWS / Cloud`), 10 security controls, and 9-stage Agile sprint delivery. |
| `categories.html` | Live searchable & filterable directory of all 7 business communities with subcategory tags and deep links to `contact.html`. |
| `how-it-works.html` | 4-step overview timeline, interactive keyboard-accessible tabs for the 12-step Business Owner flow, 10-step Admin flow, and 9-step Requirement Matching process, plus 6 matching parameters. |
| `roadmap.html` | Release 1 vs. Release 2 comparison cards, 16-row feature matrix table, estimated 20–22 week delivery phases, and 12-item Future Product Vision. |
| `contact.html` | Editable contact placeholders, URL-prefilled inquiry form, accessible `:user-invalid` / `:user-valid` validation (demo-only, no backend), and native accordion FAQ. |
| `privacy.html` | Dedicated editable Privacy Policy placeholder page. |
| `terms.html` | Dedicated editable Terms & Conditions placeholder page. |

## Animations & Micro-Interactions

- **Top Scroll Progress Bar** (`animation-timeline: scroll()` with JS scroll fallback)
- **Cross-Document View Transitions** (`@view-transition { navigation: auto; }`)
- **Staged Hero Choreography & SVG Connector Pulses**
- **Staggered Scroll Reveals** (`IntersectionObserver` with automatic grid stagger delays)
- **Cursor-Reactive Radial Spotlight Sheen** on interactive cards
- **Accessible Sector Marquee** with WCAG 2.2.2 Pause/Play toggle
- **Native Popover Navigation & `Platform ▾` Dropdown** (hover-preview + click-pin on desktop, inline disclosure on mobile)
- All motion respects `@media (prefers-reduced-motion: reduce)`.

## Preview Locally

```bash
cd telikart-website
python3 -m http.server 8765
```

Visit `http://localhost:8765`.
