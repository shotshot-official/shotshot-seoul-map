# Product — Shotshot Map

## Platform

web

## Positioning Context
Mobile-first Web Application (responsive desktop split view supported).

## Users

- **Primary (Exploratory MVP Audience):** Repeat foreign travelers to Korea and foreign residents living in Korea who want to discover local hobbies/sports activities and memorable photo spots beyond generic tourist checklists.
- **Undecided Audience Parameters:** Priority countries, supported UI languages beyond English, target age/gender segments, and whether domestic Korean users will later be included as a primary audience are not yet finalized.

## Product Purpose

Shotshot Map is a free discovery map where foreigners in Korea can explore local hobby/fitness venues and curated photo spots, inspect practical venue details and walking routes, and optionally connect to paid services such as activity booking or team-operated snap photography. The map itself is free to browse; revenue is intended to come from value-added booking and snap photography services.

## Positioning

Unlike general-purpose navigation apps built primarily for Korean speakers or static tourism blogs without structured location context, Shotshot Map pairs an accessible English-first free interactive map with team-curated local insights, foreigner-relevant usage notes, and optional photography/booking experiences.

## Operating Context

- **Origin & Scope Pivot:** An earlier *Hidden Map* experiment tested Jongno 3-ga / Ikseon-dong public restrooms, bungeoppang stalls, and walking routes. That experiment is prior exploration and is **not** the committed core scope of Shotshot Map.
- **Current Seed Dataset:** Starts from a team-curated Google My Maps list (*My favorite sports in Seoul*, 19 active venues across Gym, Boxing, and Sauna, plus an empty Badminton layer).
- **MVP Phase:** Validate whether users actually use the free map to discover places/routes and show interest in paid booking or snap photography before scaling operations across many categories or regions.
- **Retention Question:** A single-trip tourist map suffers low repeat usage; the hypothesis that discovering new hobby/sports activities or photo routes across neighborhoods drives repeat use remains to be validated.

## Product Pillars

1. **Free Discovery Map (P0):** Zero-cost interactive map displaying verified places with Shotshot descriptions, photos (with clean fallback when absent), and practical venue details.
2. **Photo Spot Walking Routes (P1 Extension):** Bundled walking sequences connecting nearby photo spots with visit order, distance/estimated duration, and per-spot highlights.
3. **Paid Activity Booking & Snap Photography (P1 Optional Conversion):** Non-intrusive conversion paths from map discovery into activity booking or team-operated snap shoots (*"If you want great photos taken here, try our paid snap photography service"*).

## Brand & Copy Commitments

- **Name:** Shotshot Map (`샷샷 맵`).
- **Voice:** Helpful, transparent, friendly English tailored to foreigners navigating local Korean venues; always keep local Korean place names accessible for real-world wayfinding.
- **Honest Scope:** Never display unverified market statistics (such as old 2026 tourist estimates) or unconfirmed pricing/refund terms as official commitments.

## Evidence on Hand vs Explicit Absences

- **On Hand:**
  - Verified Google My Maps viewer & KML export endpoint (`mid=1H3qUwgWYA-9AWfMBXpSXYqZ2wdxDhj4`) containing 4 folders (`Gym`: 5, `Badminton`: 0, `Boxing`: 10, `Sauna`: 4; total 19 Point placemarks).
  - Real venue metadata snippets (prices, hours, facilities, Naver Map links) inside KML descriptions.
  - Camera hardware availability among team members to pilot snap photography.
- **Absences / Undecided:**
  - Zero venue photographs are embedded in the current Google My Maps KML (`gx_media_links` absent across all 19 items).
  - Finalized first target country/language, pilot neighborhood, activity categories, booking operational workflow, snap shoot pricing/delivery process, and MVP KPIs.
