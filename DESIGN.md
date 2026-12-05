---
name: Notenfeder
description: Offline teaching companion for timetable, seating plan and grades. Calm, precise, built for the classroom.
colors:
  canvas: "#eef0f4"
  surface: "#ffffff"
  surface-sunken: "#eef0f4"
  row-alt: "#f5f6fa"
  ink: "#1d2a4a"
  muted: "#4d5875"
  line: "#dde1ea"
  control-border: "#7f88a3"
  action: "#3b3f9e"
  action-strong: "#2d3180"
  action-tint: "#e7e8fb"
  floor: "#e7e8fb"
  floor-dot: "#a9aed3"
  success: "#1f6e43"
  success-tint: "#e2efe7"
  warning: "#8c4a06"
  warning-tint: "#fdf0dc"
  error: "#b42d1c"
  error-tint: "#fbe7e4"
  focus: "#3b3f9e"
typography:
  display:
    fontFamily: "Literata, Georgia, serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Literata, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "Literata, Georgia, serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Public Sans, -apple-system, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Public Sans, -apple-system, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.3
  caption:
    fontFamily: "Public Sans, -apple-system, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.35
  data:
    fontFamily: "Public Sans, -apple-system, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.2
    fontFeature: "\"tnum\" 1"
rounded:
  xs: "3px"
  sm: "4px"
  md: "6px"
  full: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    height: "44px"
    padding: "0 18px"
  button-primary-hover:
    backgroundColor: "{colors.action-strong}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.action-strong}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    height: "44px"
    padding: "0 18px"
  icon-button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.action-strong}"
    rounded: "{rounded.sm}"
    size: "44px"
  speed-dial:
    backgroundColor: "{colors.action}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    size: "44px"
  toggle-active:
    backgroundColor: "{colors.action}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
  toggle:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "16px"
  seat:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  lesson:
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  type-badge:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.action}"
    typography: "{typography.caption}"
    rounded: "{rounded.xs}"
    padding: "1px 7px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "44px"
  dialog:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "24px"
  grade-badge:
    rounded: "{rounded.xs}"
    size: "24px"
---

# Design System: Notenfeder

## Overview

**Creative North Star: "The Stamped Register"**

Notenfeder is a working tool for a teacher in front of a class. It is used standing, on a tablet or
phone, often with one hand, under classroom light, in the minutes between two lessons. The screen
must answer three questions at a glance: which lesson is now, who sits where, and what is the
state of each student. Everything else waits in the speed dial or the help.

The look is a library due-date card: blue-black ink on white card stock, crisp 1px rules, small
square corners, and results that look stamped. The surface mode is **Operate**, so the world
lends only palette, type, density and one signature move; layout, navigation and controls stay
the app's own.

**A redesign never removes or moves a feature.** Layouts, controls, modes, gestures and the help
stay as they are, and they keep their core look. Where this file asks for a different form (the
lesson side bar, the trait dots, the type badges), the change keeps the information and the
interaction.

**Signature move: the stamp.** Everything that marks a student or a lesson is a square stamp:
grade symbols, exam marks, the "abwesend" symbol, duty symbols, warnings, trait labels, the
check mark of a complete lesson and the lesson type badges. The glyphs inside use square line
ends and sharp corners (a ring becomes a square frame, a dot a small square). On seats and in
the overview, grade symbols and exam marks are tilted by −4° with a white inner frame; seat
badges for duty, warning and comment by −3°. Seat badges reach only 2px over the seat edge
and keep the small angles, as seats nearly touch. The completion check is a white stamp with a green frame, tilted
by −6°. Tool bars, pickers and settings show the symbols straight. Only photos stay round.
The nib remains the brand mark, the "Vorschlag" tool and the loading indicator.

The default theme *Stempel* carries the palette of this file. The other colour themes
(Lavendel, Ozean, Salbei, Koralle, Schiefer, …) stay selectable. A theme
remaps the `action`, `floor` and tint roles; neutrals, shapes and type stay as defined here.

**Key Characteristics:**

- White card stock on a cool gray canvas; colour reserved for action, class identity, grades and
  state.
- Angular: 3, 4 and 6px corners for every control and surface; circles only for photos.
- Flat: 1px borders instead of shadows; a shadow only on floating things.
- Literata for titles, Public Sans for everything else; tabular figures for numbers.
- All UI text in German; every explainable element carries `data-help`.

## Colors

Blue-black ink and one stamp blue on white and cool gray, with a fixed semantic set for states.

### Primary

- **Stempelblau** (#3b3f9e): the action colour. Primary buttons, the active mode, the selected
  tool, the speed dial button, the current column header of the overview, focus rings. White text
  on it reaches 8.8:1. Never a decoration or a large fill.
- **Stempelblau dunkel** (#2d3180): hover and pressed state; text on `action-tint`.
- **Stempelblau hell** (#e7e8fb): selected week and today in the timetable, the current column of
  the overview, secondary tints.

### Neutral

- **Canvas** (#eef0f4): page ground behind the cards. Flat colour, no gradients or halos.
- **Karton** (#ffffff): cards, tiles, dialogs.
- **Surface-sunken** (#eef0f4): wells inside a card, toggle tracks.
- **Row-alt** (#f5f6fa): every second row of the overview. The rows use only white and this
  neutral; colour stays with the columns and the grades.
- **Tinte** (#1d2a4a): all primary text and icons. 12.4:1 on canvas.
- **Muted** (#4d5875): secondary text, captions, inactive controls. 6.2:1 on canvas, 7.1:1 on
  white.
- **Line** (#dde1ea): borders of cards and tiles, table rules, dividers.
- **Control-border** (#7f88a3): borders of inputs and outlined controls, 3.5:1 on white.

### Semantic

- **Success** (#1f6e43 on #e2efe7): complete lesson check mark, report part columns, sync ok.
- **Warning** (#8c4a06 on #fdf0dc): *Ermahnt*, `AUSFALL`, attention dot for a step to take.
- **Error** (#b42d1c on #fbe7e4): *Maßnahme*, sync error, destructive actions such as "Stunde
  zurücksetzen".

State is never colour alone: every state also has an icon, a symbol or a word.

### Class colours

The subject sets the hue and the level the shade (5 light, Q2 dark), see
`src/lib/subjectColors.ts`. A lesson tile shows the tint as fill plus a **full 1px border** in
the accent; the seating plan rail shows it as a dot before the class name. Text on a class tint
uses the palette's text shade.

### Settings colours

Grade colours and symbols, trait colours and duty symbols are user settings. Themes and
directions never change them; they look the same in every theme and in exports.

### Classroom floor

The seating plan sits on a light floor (`floor`, #e7e8fb) with a darker dot grid (`floor-dot`).
The dots show the half-seat grid used for arranging, so they are function, not decoration. A
strong colour on the whole floor would compete with the grade colours.

### Named Rules

**The Ten Percent Rule.** The action colour covers at most a tenth of any screen. Its rarity is
what makes the next tap obvious.

**The No-Gray-On-Colour Rule.** Secondary text on a tinted surface uses a darker shade of that
tint's hue, not `muted`.

**The Theme Contract Rule.** A theme only remaps roles. Components never reference raw hex
values or Tailwind palette colours such as `red-600` or `gray-900`.

## Typography

**Display Font:** Literata (with Georgia, serif)
**Body Font:** Public Sans (with -apple-system, system-ui, sans-serif)
**Label/Mono Font:** none; numbers use Public Sans with tabular figures

**Character:** A bookish serif with sturdy serifs for titles and class names, set against a
plain, legible sans for every control and datum. Both are self-hosted, so the app stays offline.

### Hierarchy

- **Display** (Literata 700, 1.375rem, 1.2): page titles ("Stundenplan", "7c · Mathematik").
- **Headline** (Literata 700, 1.25rem, 1.25): dialog titles, settings sections.
- **Title** (Literata 700, 1rem, 1.2): class names on lesson tiles, card titles.
- **Body** (Public Sans 400, 1rem, 1.5): running text, help texts, form values. Max 70ch.
- **Label** (Public Sans 600, 0.875rem, 1.3): buttons, toggles, modes, student names in seats
  and rows.
- **Caption** (Public Sans 600, 0.75rem, 1.35): lesson times, badges, traits, `FREI`.
- **Data** (Public Sans 700, 0.8125rem, tabular figures): marks, dates, report values.

### Named Rules

**The Twelve Pixel Floor.** No text below 0.75rem, badges like `KLAUSUR` and `FREI` included.
Two exceptions: a student name fitted into a small seat (`FitText`) may shrink to 8px before
it wraps, because the full name and a calm seat matter more than its size; the trait labels
on a seat use 6px, as a hint next to their colour.

**The Aligned Numbers Rule.** Every column of numbers uses tabular figures.

## Layout

The app fills the viewport; pages do not scroll as a whole. The speed dial (help, caret, the
switch between seating plan and overview) sits in the top right corner on every screen size.

- **Timetable:** in landscape a side card with title, "Heute", "Neue Klasse", "Übersichten" and
  the month calendar, the week bar above the grid; in portrait one day with day chips.
- **Seating plan:** the floor takes the room; in landscape a rail on the right holds way back,
  title with lesson arrows, undo/redo, the four modes and their tools; on small screens a bar at
  the bottom.
- **Overview:** header with way back, title with class arrows and the seating plan switch; the
  mode bar with modes left, undo/redo right and the hint below; the table with sticky names and
  slanted date headers.
- **Spacing scale:** 4px base (4, 8, 12, 16, 24, 32, 48). Inside a group 4–8px, between groups
  16–24px, page padding 16px (12px on compact screens).
- **Compact screens** (`compact` variant: width < 600px or height < 500px): the one-hand layout
  from the README; dialogs open as sheets, the speed dial stays top right, paddings drop one step.
- **Touch targets:** at least 44 × 44px, even when the visible mark is smaller.
- **Safe areas:** fixed bars respect `env(safe-area-inset-*)`.

## Elevation & Depth

Flat. Surfaces separate by a 1px `line` border and by tone, not by shadow.

- **Level 0, ground:** `canvas`.
- **Level 1, work surface:** `surface` with a 1px `line` border: cards, seat tiles, lesson tiles.
- **Level 2, floating:** dialogs, sheets, menus, popovers, the open speed dial, the dragged tile.

### Shadow Vocabulary

- **Floating** (`box-shadow: 0 16px 40px -12px rgb(29 42 74 / 0.32)`): level 2 surfaces only.
- **Lifted** (`box-shadow: 0 8px 20px -6px rgb(29 42 74 / 0.3)`): a seat while it is dragged.

### Named Rules

**The Border Or Shadow Rule.** A surface gets a border or a shadow, never both, and level 1 never
gets a shadow.

## Shapes

- **3px (`xs`):** type badges, the `TEILNOTE` tag, small chips.
- **4px (`sm`):** buttons, icon buttons, the speed dial button, toggles, modes, inputs, seat
  tiles, lesson tiles, calendar selection, the "Vorschlag" tool.
- **6px (`md`):** cards, the classroom floor, menus, popovers, dialogs, sheets (top corners only).
- **Circle (`full`):** photos only.
- **Stamp:** grade badges, exam marks, duty and warning symbols and the complete-lesson check
  are squares with a 3–4px corner, tilted −3° to −6° where they mark a student or lesson.
  Trait labels are small tilted stamps too.

Borders are 1px; a thicker border appears only as the 2px focus ring.

## Components

- **Buttons:** square-cornered (`sm`). Primary filled with `action` ("Neue Klasse"), secondary
  white with a `control-border` frame ("Übersichten", "Heute", "Sitzplan", "Übersicht"). One
  primary button per view. Labels name the action.
- **Speed dial:** square `action` button with caret in the top right corner, the help button next
  to it; open, it lists the page's entries with labels, *Einstellungen* last. Display options are
  switches whose label says what is shown now. During a sync its ring pulses.
- **Modes and undo/redo:** classroom modes *Ermahnen*, *Bewerten*, *Kommentieren*, *Anordnen*;
  overview modes *Betrachten*, *Bewerten*, *Kommentieren*. The active one is filled with
  `action`. Undo and redo name the step.
- **Cards:** level 1, `md` corners, 16px padding. Cards never contain cards.
- **Seat tiles:** level 1, `sm` corners, 1px apart, so the floor shows only between seat
  groups. Round photo, name (`FitText`). All badges sit on the corners, 2px over the edge, with a
  thin frame in the tile colour: duty and warning
  top left, grade top right, exam marks bottom left, comment bottom right. Without a photo the
  top padding keeps the name clear of the badges. *Ermahnt* and *Maßnahme* tint the tile and
  draw an inner edge; a grade draws a thin inner ring in its colour. Suggestions show faded
  with a dashed frame; "abwesend" as a dashed slashed square.
- **Trait labels:** one row in the bottom padding of every seat, with a fixed place per
  trait: 9px squares in the 10px padding, tilted −5°, in the trait colour with its first two letters in white 6px with a
  dark 1px halo. They shrink when many traits share a narrow seat. Every seat keeps this
  padding, so photo size, name and text colour are the same with or without traits. The
  legend explains the colours.
- **Grading tools:** "Abwesend", "Löschen", the grade symbols, the nib for "Vorschlag" and the
  lesson types *Klausur*, *Nachklausur*, *Projekt*, *Projektverlängerung*; on small screens the
  one tool button with the slide picker.
- **Lesson tiles (timetable):** fill their cell without a white margin, only the 1px grid line
  between them; class tint fill and full 1px border in the subject accent, class
  in title style, subject below. The stamp check sits in the top right corner, the type
  badges (`KLAUSUR`, `N.KL.`, `PROJ.`) in the bottom right corner. Double lessons span two rows. `FERIEN`, `FEIERTAG` and
  `AUSFALL` are labelled states.
- **Free slots:** every empty slot stays a dashed box that creates a new class. The label `FREI`
  appears only between two lessons of the same day, not before the first or after the last.
- **Grade badges:** square stamps in the settings colours, symbols for oral grades, numbers (or
  points) for exam marks; closed chain entries faded.
- **Overview table:** export in the corner; slanted date headers with check mark. A lesson type
  badge stands next to its date, rotated parallel to it and at the same distance from the bottom
  edge; a type longer than a date is abbreviated (`NACHKLAUSUR` → `N.KL.`). The current column is
  highlighted; report columns (*Mündlich*, *Projekte*, *Klausuren*, *Gesamt*) follow their lesson;
  rows are numbered with photo, name and traits; comments are marked.
- **Inputs:** 44px high, `sm` corners, 1px `control-border`, 2px `focus` ring on focus.
- **Dialogs:** `md` corners, floating shadow, sheet from the bottom on narrow screens.
- **Browser surfaces:** text selection uses `action-tint`, the caret and focus ring use `focus`,
  scrollbars are thin and use `line` on `surface`.

## Do's and Don'ts

**Do**

- Keep every feature, gesture and help text when restyling (`data-help` on every explainable
  element).
- Use the roles from this file; add a role here before using a new colour.
- Mark state with colour plus symbol or text.
- Check every new text colour for 4.5:1 (3:1 for icons, borders of controls and large text) in
  light and dark mode.
- Design dark mode as its own set of surfaces, then verify contrast per theme.

**Don't**

- No radial gradients, halos or spotlights behind content.
- No coloured stripe on one side of a box (`border-l-4` and similar); use a tint, a full border
  or a leading dot.
- No border combined with a shadow on the same surface.
- No corner above 6px and no pills for controls; circles only for photos.
- No nested cards.
- No text below 12px (except fitted seat names), no all-caps body text, no justified text.
- No pulsing or looping animation except the sync ring on the speed dial button and the
  loading nib; both stop with `prefers-reduced-motion`.
- No gradient text, glassmorphism or hard offset shadows.
- No eyebrow labels above headings and no numbered section labels.
- No emoji or Unicode glyphs as icons; use the icon set.
- No raw palette colours (`red-600`, `amber-500`, `gray-900`) in components.

## Directions

Five visual directions were compared on the real timetable, seating plan and overview.
**Stempelkarte, kantig** is the chosen one and the source of this file. The decided design
notes are part of the sections above: trait row, full lesson border, light floor, neutral rows,
type badges next to the date, seats without gaps with inward badges, fitted names unchanged.
