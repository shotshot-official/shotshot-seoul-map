---
name: Shotshot Map
description: Warm alabaster, parchment, sandstone ochre, and charred timber architectural atlas for discovering Seoul local sports, traditional saunas, and extensible themed walking routes.
colors:
  alabaster-sheet: "#faf7f2"
  parchment-canvas: "#f3eee5"
  travertine-route: "#ece5d8"
  stone-band: "#e2dacb"
  sandstone-ochre: "#a89474"
  charred-timber: "#2c2824"
  umber-secondary: "#3b352f"
  umbrage-muted: "#6e6256"
  accent-boxing: "#c96a56"
  accent-gym: "#637f91"
  accent-sauna: "#cc8a48"
  accent-badminton: "#6d8f69"
  accent-photo: "#8c7298"
typography:
  display:
    fontFamily: "Marcellus, Noto Sans KR, serif"
    fontSize: "32px"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "0.02em"
  title:
    fontFamily: "Marcellus, Noto Sans KR, serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "0em"
  headline:
    fontFamily: "Libre Franklin, Noto Sans KR, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Noto Sans KR, Libre Franklin, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  meta:
    fontFamily: "Libre Franklin, Noto Sans KR, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.02em"
  micro:
    fontFamily: "Libre Franklin, Noto Sans KR, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.06em"
rounded:
  none: "0px"
  capsule: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "48px"
components:
  mode-link:
    backgroundColor: "{colors.stone-band}"
    textColor: "{colors.charred-timber}"
    typography: "{typography.micro}"
    rounded: "{rounded.none}"
    padding: "4px 0"
  category-pill:
    backgroundColor: "{colors.alabaster-sheet}"
    textColor: "{colors.charred-timber}"
    typography: "{typography.micro}"
    rounded: "{rounded.capsule}"
    padding: "6px 14px"
  category-pill-active:
    backgroundColor: "{colors.sandstone-ochre}"
    textColor: "{colors.charred-timber}"
    typography: "{typography.micro}"
    rounded: "{rounded.capsule}"
    padding: "6px 14px"
  shutter-cta:
    backgroundColor: "{colors.sandstone-ochre}"
    textColor: "{colors.charred-timber}"
    typography: "{typography.meta}"
    rounded: "{rounded.capsule}"
    padding: "8px 18px"
  venue-entry:
    backgroundColor: "{colors.parchment-canvas}"
    textColor: "{colors.charred-timber}"
    rounded: "{rounded.none}"
    padding: "16px 0 0 0"
  detail-sheet:
    backgroundColor: "{colors.alabaster-sheet}"
    textColor: "{colors.charred-timber}"
    rounded: "{rounded.none}"
    padding: "24px"
  map-pin:
    backgroundColor: "{colors.alabaster-sheet}"
    textColor: "{colors.charred-timber}"
    typography: "{typography.micro}"
    rounded: "{rounded.capsule}"
    width: "36px"
    height: "36px"
  map-pin-active:
    backgroundColor: "{colors.sandstone-ochre}"
    textColor: "{colors.charred-timber}"
---

# Design System: Shotshot Map

## Overview

**Creative North Star: "The Warm Alabaster, Sandstone & Timber Architectural Atlas"**

Shotshot Map adapts the warm earthy harmony of alabaster paper (`#faf7f2`), natural parchment (`#f3eee5`), soft travertine (`#ece5d8`), stone band (`#e2dacb`), sandstone ochre (`#a89474`), and charred timber ink (`#2c2824`) inspired by `sondaven.com/en`—refined as a uniformly warm, calm daylight exploration surface with high contrast across bilingual venue lists and extensible multi-theme routes (`Photo Walk`, `Sport & Sauna`, etc.).

Venue entries and route stops use a `grid-cols-[32px_1fr]` architectural hang-line with top-right pinned category pills (`shrink-0`). Selecting any spot or route opens a layered **Warm Alabaster (`#faf7f2`)** architectural sheet crowned with a `4px` Sandstone Ochre (`#a89474`) top accent and `120px | 1fr` specification table—preserving lightness and calm instead of jarring black blocks.

**Confirmed Anti-References:** harsh black detail slabs, GIS jargon (`FIT SEOUL`), broken compact MapLibre attribution icons, cluttered map badges obscuring category icons, neon accents, white drop-shadow SaaS cards, Lucide generic icons, and corner L-brackets.

**Key Characteristics:**
- Cohesive warm paper-and-stone palette (`#faf7f2` alabaster sheets/pins, `#f3eee5` spots parchment, `#ece5d8` routes travertine, `#e2dacb` stone header/drawer, `#a89474` active pills/accents, `#2c2824` ink & rules)
- Natural map chrome: `Reset map` / `Full route` crosshair pill (`#faf7f2`), custom non-breaking bottom-right React attribution capsule (`© OpenFreeMap · © OpenStreetMap`), and `#faf7f2` live telemetry pill
- Instant-recognition soft-duotone category icons (`CategoryStampIcon`): dumbbell (`gym`), plump front-thumb boxing glove (`boxing`), steaming bath tub `♨` (`sauna`), angled shuttlecock (`badminton`), retro camera (`photo-spot`)
- Clean `36×36px` Spots pins displaying the icon alone (callouts show `01 · Name` on hover/selection) and side-by-side `[icon + 01]` route stop capsules

## Colors

All colors form an 8-stop warm light-surface spectrum calibrated for crisp daylight readability (`>= 5.65:1` across labels and `>= 10:1` across prose).

### Primary
- **Charred Timber** (`#2c2824`): Primary headings, body ink, borders, architectural double-rules, and active route card borders (`13.8:1` on `#faf7f2`).
- **Sandstone Ochre** (`#a89474`): Active filter/theme pills, selected map pins, detail sheet top accent bar, `Naver Map ↗` CTA fill, and soft duotone icon fills (`5.03:1` with `#2c2824`).

### Secondary
- **Umber Secondary** (`#3b352f`): Bilingual Korean subtitles, attribution text, and metadata strips (`10.2:1` on `#f3eee5`).
- **Umbrage Muted** (`#6e6256`): Tracked `11px` specification keys (`PRICING`, `SCHEDULE`, `FACILITIES`, `VISITOR NOTES`) on `#faf7f2` alabaster sheets (`5.65:1`).

### Tertiary
- **Soft Travertine** (`#ece5d8`): `ROUTES` page ground and embedded Korean Taxi Pass blocks inside `#faf7f2` detail sheets.

### Neutral
- **Alabaster Sheet** (`#faf7f2`): Active detail sheets (`PlaceDetailView`, `pilotModal`), Route Pilot CTA cards, map pins, `+ / -` controls, reset/attribution capsules, and resting category tags.
- **Parchment Canvas** (`#f3eee5`): Primary scrollable canvas in `SPOTS` mode.
- **Stone Band** (`#e2dacb`): Header band, footer band, Category Index Drawer, and secondary action pills (`Close`, `Google Maps` hover).

### Named Rules
**The Light Paper-on-Stone Layering Rule.** Layer surfaces cleanly from `#f3eee5` ground -> `#faf7f2` opened detail sheet (crowned with a `4px` `#a89474` bar) -> `#ece5d8` Taxi Pass block instead of inverting into harsh dark slabs.

**The Single Palette Token Compliance Rule.** Restrict every CSS and Tailwind color literal across `app/` and `components/` strictly to the 8 tokens declared in YAML frontmatter (`#faf7f2`, `#f3eee5`, `#ece5d8`, `#e2dacb`, `#a89474`, `#2c2824`, `#3b352f`, `#6e6256`).

## Typography

**Display & Numeral Font:** `Marcellus` (chiseled Roman serif for `SHOTSHOT MAP`, detail venue titles, and `01`–`19` numerals)
**Technical UI & Meta Font:** `Libre Franklin` (`400..700`, tracked labels, tabular indices, pills, and mode links)
**Korean & Body Font:** `Noto Sans KR` (`400, 500, 700` for body descriptions and bilingual venue titles)

### Hierarchy
- **Display** (`400`, `32px`, `1.05`, `0.02em`): Centered `SHOTSHOT MAP` chiseled wordmark and fullscreen Korean taxi display card.
- **Title** (`400`, `22px`, `1.25`, `0em`): Selected venue or route title inside `#faf7f2` detail sheets.
- **Headline** (`600`, `18px`, `1.4`, `-0.01em`): Venue titles and `Marcellus` `18px` numerals (`01`–`19`).
- **Body** (`400`, `15px`, `1.6`, `0em`): Descriptions, Korean subtitles, search input, and spec values.
- **Meta** (`500`, `13px`, `1.5`, `0.02em`): Natural-case shutter CTA pills (`Naver Map ↗`) and `tabular-nums` metadata strips.
- **Micro** (`600`, `11px`, `1.4`, `0.06em`): Mode links, category icons/pills, `Reset map` / `Full route`, custom attribution pill, `01 / 19` counter, and footer.

## Layout & Shapes

4-tier responsive margins (`3.5%` mobile, `2.5%` tablet/desktop) anchored by a `#e2dacb` 3-Zone Header + `.arch-divider`:
- **Mobile (`< 768px`):** Compact `22px` title header + 3-way `Split | Map | List` view toggle (`Split` places a non-sticky `228px` panoramic map above 1-row horizontal category pills and compact `line-clamp-2` rows; `Map` expands the map with an inline pin preview bar; `List` unlocks full-screen browsing).
- **Tablet Portrait (`768px–1023px`):** Non-sticky panoramic `340px` map (`~2.2:1`) above a single-row filter+search toolbar and a **2-column** venue/stop grid (`md:grid-cols-2`).
- **Tablet Landscape (`1024px–1279px`):** `42% / 58%` side-by-side split with capped sticky map (`lg:max-h-[780px]`) paired with a spacious **1-column** hang-line list (`lg:grid-cols-1`).
- **Desktop (`>= 1280px`):** `44% / 56%` split with sticky map and **2-column** editorial index (`xl:grid-cols-2`).

Structural panels keep `0px` corners; interactive pills, route stop capsules, steppers, and `36×36px` map pins round to `9999px`.

## Components

- **Custom Duotone Category Icons (`CategoryStampIcon.tsx`):** `gym` (horizontal dumbbell), `boxing` (front-thumb glove), `sauna` (steaming bath tub `♨`), `badminton` (flared shuttlecock), `photo-spot` (retro camera), shaded in `35%` `#a89474` fill + `1.8px` `#2c2824` stroke.
- **Map Chrome (`MapCanvas.tsx`):** Crosshair `Reset map` / `Full route` capsule, bottom-right custom React attribution capsule (`© OpenFreeMap · © OpenStreetMap` / `© CARTO`), circular `36×36px` Spots pins, and side-by-side `[icon + 01]` route capsules.
- **Warm Alabaster Detail Sheet (`PlaceDetailView.tsx`):** `#faf7f2` panel with `#a89474` top rule, `120px | 1fr` spec table (`#6e6256` keys), `#ece5d8` Korean Door / Taxi Pass, and Sandstone `Naver Map ↗` CTA.

## Do's and Don'ts

### Do:
- **Do** keep all detail panels and CTAs on light `#faf7f2` / `#ece5d8` paper surfaces bordered by `#2c2824` and `#a89474`.
- **Do** use human-friendly map button copy (`Reset map` / `Full route`, `지도 초기화` / `코스 한눈에`).
- **Do** render custom React map attribution rather than MapLibre's compact toggle control.

### Don't:
- **Don't** render dark `#2c2824` card slabs, overlay small corner number circles onto map pin icons, or leave undeclared colors outside the 8 tokens.
- **Don't** violate the 6 font-size steps (`32px`, `22px`, `18px`, `15px`, `13px`, `11px`).
