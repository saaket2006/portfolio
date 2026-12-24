---
name: Saaket Baldawa Portfolio
description: A personal software portfolio with an olive-black canvas and lime accents.
colors:
  canvas: "#0c100c"
  surface: "#151c15"
  header: "#101510"
  text: "#f0f4eb"
  muted-text: "#a9b5a5"
  line: "#303c2d"
  accent: "#bdf37b"
  accent-ink: "#16210d"
typography:
  display:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontWeight: 700
    lineHeight: 0.99
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  terminal:
    fontFamily: "ui-monospace, monospace"
    fontSize: "0.82rem"
    fontWeight: 400
    lineHeight: 1.65
rounded:
  button: "0.5rem"
  window: "0.875rem"
spacing:
  actions: "0.75rem"
  panel: "1rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.button}"
    padding: "0.65rem 1rem"
  window:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.window}"
---

## Overview

The portfolio is for visitors exploring Saaket Baldawa's AI and software work. It pairs a glyph portrait and terminal details with plain navigation, published project media, and direct contact links.

## Colors

Use lime for primary actions, keyboard focus, and active locations. Use the softer foreground for explanatory text and thin olive lines for boundaries. The public palette is fixed.

## Typography

Space Grotesk carries names and headings. Plus Jakarta Sans handles descriptions and navigation. Monospace is used for code prompts, project identifiers, and commands.

## Layout

The home page leads with an asymmetric portrait and introduction, then moves through About, Skills, Work, Contact, and Fun. Work entries alternate media and text on wide screens. On narrow screens, keep the visual and copy in a single column and preserve the order of controls. The inner routes share the header and footer.

## Components

The portrait is rendered from the active profile photo. The contact terminal accepts only the commands shown in the index. The project preview frame contains the actual media or architecture supplied for the project.
