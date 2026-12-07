---
name: MealVision
description: A field guide plate of your fridge. A photo of ingredients is identified, corrected and turned into meals.
colors:
  forest-950: "#0f2116"
  forest-900: "#17301f"
  forest-800: "#1f3f2a"
  forest-700: "#2c5539"
  moss: "#b9cbb0"
  plate: "#e4ecdb"
  plate-light: "#f1f5ea"
  plate-dark: "#cfdcc3"
  ink: "#17301f"
  ink-soft: "#3f5a46"
  vermilion: "#c8402b"
  vermilion-deep: "#9c2c1a"
  saffron: "#f2c94c"
  saffron-deep: "#dcb02e"
typography:
  display:
    fontFamily: "'Bricolage Grotesque Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 6.2vw, 5.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 96"
  headline:
    fontFamily: "'Bricolage Grotesque Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 96"
  title:
    fontFamily: "'Bricolage Grotesque Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.333
    letterSpacing: "-0.025em"
  body:
    fontFamily: "'Bricolage Grotesque Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-lg:
    fontFamily: "'Bricolage Grotesque Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "'Bricolage Grotesque Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.429
    fontFeature: "'tnum'"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  gutter: "20px"
  gutter-sm: "32px"
  gutter-lg: "56px"
  section: "80px"
  section-lg: "112px"
  container: "84rem"
components:
  button-primary:
    backgroundColor: "{colors.saffron}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "#f6d468"
  button-on-plate:
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "10px 20px"
  button-on-plate-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.plate-light}"
  button-on-forest:
    textColor: "{colors.plate-light}"
    rounded: "{rounded.full}"
    padding: "10px 20px"
  button-on-forest-hover:
    backgroundColor: "{colors.forest-800}"
  button-quiet:
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.full}"
    padding: "8px 12px"
  button-quiet-hover:
    textColor: "{colors.ink}"
  field:
    backgroundColor: "{colors.plate-light}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  toggle:
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "6px 14px"
  toggle-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.plate-light}"
  nav-link:
    textColor: "{colors.moss}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
  nav-link-active:
    backgroundColor: "{colors.forest-700}"
    textColor: "{colors.plate-light}"
  chip-used:
    backgroundColor: "{colors.forest-900}"
    textColor: "{colors.plate-light}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
  chip-extra:
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
  plate:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "16px"
  meal-card:
    backgroundColor: "{colors.plate-light}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  detection-tag:
    backgroundColor: "{colors.vermilion-deep}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
---

# Design System: MealVision

## Overview

**Creative North Star: "The Field Guide Plate"**

Detection is treated as identification. The site reads like a field guide to your fridge: a dark forest green cover, and pale celadon plates laid on it that hold every piece of working content. On a plate, each ingredient the model finds is marked in vermilion, either with a box and a small tag or with a leader line running out to its name and confidence figure. Saffron is kept for the one action that moves the visitor forward.

The system is dense where it shows evidence and quiet everywhere else. One typeface, Bricolage Grotesque, carries everything from the 92px headline to the 12px box tag; hierarchy comes from weight, width and size, not from a second family. Confidence figures, times and counts use tabular numerals so columns of numbers line up. Surfaces are flat. Depth comes from the step between the green ground and the pale plates, with a single soft shadow under the hero plate and a hard saffron edge under the primary button.

Motion is small and tied to meaning: leader lines draw outward from each ingredient and their tags settle in after them, loading states pulse softly, and controls shift by one pixel when pressed. All of it is switched off when the visitor prefers reduced motion.

**Key Characteristics:**
- Forest green ground (`forest-900`) with pale celadon plates (`plate`, `plate-light`) as every working surface.
- Vermilion marks only what the model found or what went wrong; saffron marks only the primary action and focus.
- One variable typeface throughout, with tabular figures for every number.
- Pill-shaped controls, gently rounded plates, 2px outlines.
- Lists and tables separated by hairlines, not by boxes inside boxes.
- Real model output (boxes, labels, confidence) shown as the main image, not hidden.

## Colors

A two-tone green world, dark cover and pale page, with two warm signals placed on it sparingly.

### Primary
- **Saffron** (`saffron`): the single primary action on any view ("Identify my ingredients", "Suggest meals", "Send message"), the focus outline on dark ground, the focus ring on fields, text selection, the dot in the logo mark, the active link in the mobile menu and the letter headings of the food index.
- **Deep Saffron** (`saffron-deep`): a deeper saffron kept in reserve for pressed or bordered saffron surfaces. It is not used as a fill.

### Secondary
- **Vermilion** (`vermilion`): the model's marks. Detection box outlines, leader lines and the dot at each specimen. Also the text caret in inputs.
- **Deep Vermilion** (`vermilion-deep`): vermilion at text strength on pale plates. Box tag backgrounds, confidence figures beside leader lines, error messages, numbered list markers, link hover on plates and the remove-button hover.

### Neutral
- **Forest 900** (`forest-900`): the page ground, and the fill of dark blocks placed on a plate (ingredient chips, the service nodes on the How it works page).
- **Forest 950** (`forest-950`): the deepest ground. Footer, mobile menu, the "How it is built" band, the camera viewfinder frame and the scrollbar track.
- **Forest 800** (`forest-800`): hover fill of the outline button on dark ground.
- **Forest 700** (`forest-700`): hairlines on dark ground, the active navigation pill and the scrollbar thumb.
- **Moss** (`moss`): secondary text on dark ground, inactive navigation links and the outline of the on-forest button.
- **Plate** (`plate`): the main working surface. Hero plate, the Identify and Contact panels, the closing band, and primary text on dark ground.
- **Plate Light** (`plate-light`): the lighter surface. The About article, the "From a photo to a plate of food" band, meal cards, fields, the drop zone, row hover, and bright text on dark ground.
- **Plate Dark** (`plate-dark`): hairlines and dividers on plates, image placeholders, the drop zone while dragging and the icon-button hover fill.
- **Ink** (`ink`): text, 2px outlines and pressed fills on plates. It is the same value as Forest 900, so text on a plate is the colour of the ground beneath the plate.
- **Soft Ink** (`ink-soft`): secondary text, captions, placeholder text, field borders and dashed outlines on plates.

### Named Rules
**The One Saffron Rule.** Each view has one saffron-filled button. Everything else that needs a button uses an outline or an underline.

**The Vermilion Means Found Rule.** Vermilion belongs to the model's output and to errors. It is never a decorative accent, a heading colour or a button fill.

**The Two Grounds Rule.** Text on forest uses `plate`, `plate-light` or `moss`. Text on a plate uses `ink` or `ink-soft`. The two sets are not mixed.

## Typography

**Display Font:** Bricolage Grotesque Variable (with ui-sans-serif, system-ui, sans-serif)
**Body Font:** Bricolage Grotesque Variable (same stack)
**Label/Mono Font:** none; labels use the same family with tabular numerals

**Character:** One characterful grotesque does all the work. Headlines are heavy, slightly condensed and tightly tracked; running text is the same face at regular weight, with optical sizing left on automatic so small sizes stay open.

### Hierarchy
- **Display** (800, `clamp(2.75rem, 6.2vw, 5.75rem)`, line-height 0.95, tracking -0.035em, width 96%): the home page headline only.
- **Headline** (800, 2.25rem to 3.75rem by breakpoint, line-height 0.95, tracking -0.035em, width 96%): page titles and section headings. The not-found page goes up to 4.5rem. Kept short with a 14 to 16 character measure where it is the lead element.
- **Title** (700, 1.5rem, tracking -0.025em): step headings, definition terms, meal names (up to 1.875rem), and sub-headings on the About page (1.875rem).
- **Body** (400, 1rem, line-height 1.5): descriptions, captions and helper text. Lead paragraphs use 1.25rem. Line length is capped between 34 and 68 characters depending on the block.
- **Body Large** (400, 1.125rem, line-height 1.625): long-form reading on the About page and definition text.
- **Label** (500 to 600, 0.875rem, tabular numerals): confidence figures, meal metadata, chip text and form hints. Box tags drop to 0.75rem on narrow screens.

Control text is 600. Form labels and small headings inside cards are 700 at body size.

### Named Rules
**The One Family Rule.** No second typeface. Contrast comes from weight 400 against 700 and 800, and from the 96% width on display sizes.

**The Tabular Figures Rule.** Any number a visitor might compare (confidence, minutes, counts) is set with tabular numerals.

## Layout

Content sits in a centred container capped at 84rem, with side gutters of 20px, 32px from 640px and 56px from 1024px. Panel pages (Identify, About, Contact) narrow the outer gutter to 12px on small screens so the plate itself can run nearly edge to edge.

The home page alternates full-width bands: forest ground, pale plate, forest ground, deepest forest, pale plate. Bands have 80px of vertical padding, 112px from 1024px. Inside bands, layouts are asymmetric grids that collapse to one column below 1024px: 5 to 7 for the hero, 5 / 3 / 4 across twelve columns for the three steps, 4 to 8 for the food index, 3 to 2 for the Identify workspace and 5 to 6 for Contact. The food index flows as two text columns, three from 640px and four from 1280px.

Panel pages are a single large plate on the forest ground. The header is a simple row: logo left, three links right, replaced below 768px by a menu button that opens a full-width list under the header. The footer stacks below 768px.

On screens narrower than 640px the specimen plate has no side margins for tags, so it switches from leader lines to labelled boxes drawn on the photo.

Breakpoints are 640px, 768px, 1024px and 1280px.

## Elevation & Depth

The system is flat. Depth is tonal: pale plates on a dark ground, `plate-light` cards on a `plate` panel, `plate-dark` hairlines between rows. There are two shadows in the whole product, and no blur or glass effects.

### Shadow Vocabulary
- **Hero plate drop** (`box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.7)`): lifts the home page specimen plate off the forest ground. Used once.
- **Primary button shadow** (`box-shadow: 0 10px 24px -12px rgb(0 0 0 / 0.6)`): a short, soft cast shadow that lifts the saffron button off the surface.

### Named Rules
**The Flat Plate Rule.** Plates, cards, fields and chips have no shadow. Separation is a change of tone or a hairline.

## Shapes

Two shapes do the work. Controls and chips are full pills (9999px): buttons, navigation links, toggles, ingredient chips and round icon buttons. Surfaces are gently rounded rectangles: 12px for page-level plates, 8px for cards and inner panels, 6px for photos, fields, the drop zone and thumbnails, and 4px for detection boxes and their tags.

Outlines are 2px and solid for controls (outline buttons, fields, toggles, the selected thumbnail, the diagram nodes) and 2px dashed for places where something can be added (the drop zone, the add-photo and add-camera tiles). Dividers are 1px hairlines in `plate-dark` on plates and `forest-700` on forest. Photos are clipped to their rounded frame.

The logo mark is four rounded corner brackets, a detection frame, around a saffron dot.

## Components

### Buttons
Every button is the same object: a pill with 600-weight text, an 8px gap for an optional icon, a 200ms ease-out transition on colour, position and shadow, a 1px downward shift when pressed and 50% opacity when disabled.

- **Shape:** full pill (9999px).
- **Primary:** saffron fill, ink text, 12px by 24px padding, the primary button shadow. Enlarged on the home, About and not-found pages to 16px by 28px or 32px padding with 1.125rem or 1.25rem text. Hover lightens the fill to `#f6d468`.
- **On plate:** transparent with a 2px ink outline and ink text, 10px by 20px padding. Hover inverts to an ink fill with `plate-light` text.
- **On forest:** transparent with a 2px moss outline and `plate-light` text. Hover brightens the outline to `plate-light` and fills with `forest-800`.
- **Quiet:** underlined soft-ink text with 8px by 12px padding and no outline. Hover darkens to ink.
- **Icon buttons:** round, 36px in list rows and 28px on thumbnails. The thumbnail remove button is an ink disc that turns deep vermilion on hover.
- **Focus:** a 3px outline offset by 3px, saffron on forest and ink on plates.

### Chips
- **Toggle:** pill with a 2px outline at 60% soft ink, ink text, 500 weight, capitalised. Hover firms the outline to ink. Pressed fills with ink and switches text to `plate-light`. Used for meal type and diet.
- **Ingredient used:** `forest-900` fill, `plate-light` text, 0.875rem at 500 weight.
- **Ingredient to buy:** 1px soft-ink outline, ink text, no fill.

### Cards / Containers
- **Plate:** the page-level surface. `plate` or `plate-light` fill, 12px corners, no border. Padding runs from 16px on small screens to 40px on Identify and up to 64px sideways on About and Contact. Only the hero plate carries a shadow.
- **Meal card:** `plate-light` fill on a `plate` panel, 8px corners, 16px padding (24px from 640px). A square photo sits left from 768px and above otherwise, in a 6px frame with a `plate-dark` placeholder. The photo fades in over 500ms; while waiting, a soft pulse and the text "Painting the dish…"; if it fails, an icon and "No picture this time", and the recipe stays readable.
- **Index list:** rows divided by `plate-dark` hairlines, name at 1.125rem and 600 weight on the left, a tabular figure on the right. On Identify the row lightens to `plate-light` on hover and dims every other box on the photo to 25%.
- **Definition rows:** on forest, a 14rem term column beside the text, separated by `forest-700` hairlines.
- **Diagram node:** 2px ink outline, 8px corners; the service nodes beside it are solid `forest-900` blocks with `plate-light` and moss text.

### Inputs / Fields
- **Style:** `plate-light` fill, 2px soft-ink border, 6px corners, 10px by 14px padding, ink text, soft-ink placeholder at 80%, vermilion caret.
- **Focus:** the border turns ink and a 3px saffron ring appears; the default outline is suppressed here in favour of the ring.
- **Labels:** 700 weight, above the field with a 6px gap.
- **Drop zone:** 2px dashed soft-ink outline on `plate-light`, at least 22rem tall, centred icon, prompt and buttons. While a file is dragged over it the outline turns ink and the fill `plate-dark`.
- **Errors:** deep vermilion text at 500 to 600 weight beside a warning triangle, placed directly under what failed.

### Navigation
- **Header:** logo mark and the name at 1.25rem and 700 weight on the left; three pill links on the right in moss at 500 weight. Hover brightens to `plate-light`; the current page has a `forest-700` pill behind it.
- **Mobile:** below 768px the links become a 44px round menu button. The menu opens as a `forest-950` strip under the header with `forest-700` hairlines above and below; links are 1.125rem and the current page is saffron.
- **Skip link:** hidden until focused, then a saffron pill at the top left.
- **Footer:** `forest-950` with a `forest-700` top hairline, moss text and underlined links that brighten on hover.

### Specimen Plate
The signature component. A square photo sits in the middle 52% of a plate. From the centre of each detection a vermilion leader line (2px, round joins) runs to an elbow at the photo's edge and out into the margin, where a tag gives the label at 1.125rem to 1.25rem in bold ink and "NN% confident" in deep vermilion tabular figures. A vermilion dot with a white centre marks each specimen. Tags sort to the nearer side and are spaced so they never overlap. Lines draw in over 0.9s and tags fade, unblur and rise 6px over 0.6s, both on `cubic-bezier(0.16, 1, 0.3, 1)` and staggered 0.16s per detection. A caption under the plate begins with a bold "Plate 1."

### Detection Image
A photo in a 6px frame with the model's boxes drawn on it. Each box is a 2px vermilion outline with 4px corners. Its tag sits on the top-left corner, above the box or inside it when the box touches the top of the photo: deep vermilion fill, white text, 600 weight, tabular figures, label followed by confidence. Boxes fade to 25% over 200ms when another ingredient is highlighted. While a file is being analysed a `forest-950` bar at 85% opacity covers the bottom edge with a spinner and a status line.

## Do's and Don'ts

### Do:
- **Do** put all working content on a plate (`plate` or `plate-light`) and keep the forest ground for the cover, navigation and reference bands.
- **Do** keep one saffron-filled button per view and use the outline or quiet button for everything else.
- **Do** show the model's real boxes, labels and confidence figures wherever a detection is pictured.
- **Do** set every comparable number with tabular numerals.
- **Do** make controls full pills and surfaces rounded rectangles at 12px, 8px, 6px or 4px.
- **Do** use 2px solid outlines for controls and 2px dashed outlines for places where something can be added.
- **Do** separate rows with 1px hairlines: `plate-dark` on plates, `forest-700` on forest.
- **Do** use `cubic-bezier(0.16, 1, 0.3, 1)` for entrances and 150 to 200ms ease-out for state changes, and keep all animation inside the reduced-motion guard.
- **Do** keep the focus outline at 3px with a 3px offset: saffron on forest, ink on plates.
- **Do** give every loading, empty and failed state its own plain sentence in place, so a failed recipe or picture never blocks the rest of the result.

### Don't:
- **Don't** use vermilion for decoration, headings or button fills; it means "the model found this" or "this went wrong".
- **Don't** add a second typeface, a monospace face or italic display type.
- **Don't** add shadows to plates, cards, fields or chips; the only shadows are the hero plate drop and the primary button edge.
- **Don't** put pale text colours on a plate or ink on the forest ground.
- **Don't** use gradients, glass blur or glow effects; none exist in the system.
- **Don't** nest outlined boxes inside outlined boxes; use a tone change or a hairline.
- **Don't** square off buttons or round plates into pills.
- **Don't** replace the home page's specimen plate with a headline, button and screenshot hero or a row of three feature cards.
