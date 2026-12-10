---
name: mymined
description: Tokens sampled from the public preview of https://flavors.design/f/mymined. The flavor file itself asks for a sign-in, so these values come from that preview, not from a copied DESIGN.md.
colors:
  background: "#ffffff"
  foreground: "#1c1917"
  primary: "#ff511b"
  primary-foreground: "#ffffff"
  muted: "#f6f3f0"
  muted-foreground: "#57534e"
  border: "#e7e0da"
  card: "#ffffff"
  glow-coral: "#fc7a5a"
  glow-peach: "#ffccbe"
  glow-pink: "#e8899f"
  glow-lavender: "#d3a7da"
  chip-peach: "#fff1e8"
  chip-blue: "#eef6ff"
  chip-lavender: "#f6eef8"
typography:
  display:
    fontFamily: Fraunces
    fontSize: 4.5rem
    fontWeight: 560
    lineHeight: 0.95
    letterSpacing: -0.03em
  body:
    fontFamily: Outfit
    fontSize: 1.0625rem
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: Outfit
    fontSize: 0.875rem
    fontWeight: 500
rounded:
  control: 999px
  card: 24px
spacing:
  section: 96px
  content: 24px
---

## Overview

Light page, white center, warm color only at the edges. One orange action. Serif for the headline, sans for everything else. The landing can be centered. An audit is a document: same header, plain background, left aligned.

## Colors

Mapped onto the shadcn semantic variables in `app/globals.css`.

- **Primary (#ff511b):** the single filled action. White text on it.
- **Foreground (#1c1917):** headlines and body.
- **Muted (#57534e on #f6f3f0):** support text and quiet surfaces.
- **Glow coral, peach, pink, lavender:** the edge wash on the homepage only. They are not button colors.
- **Chips:** pastel pills for the three engines. Dark text on each pastel.

## Typography

Fraunces for `h1` and step numbers. Outfit for navigation, body, tables, and buttons. Do not set a second display face.

## Layout

Homepage content sits in a column about 68rem wide. The headline column is narrower, centered. Sections stack with a large gap. The audit page uses the same column, left aligned, so the table can scroll sideways instead of squeezing.

## Elevation & Depth

No drop shadows. Separation is the white surface, a hairline border, and the edge wash behind the homepage.

## Shapes

Buttons and chips are pills. Cards use 24px. The audit table keeps a small radius so rows stay readable.

## Motion

No entrance animation. Hover only darkens the orange button.

## Voice & Content Strategy

French. Short sentences. A number on the homepage names the study, the population, and the date. A number in an audit comes from that file. No price, no client count, no promise of a ranking.

## Components

- **Header:** name on the left, one text link on the right.
- **Button:** pill, `--primary` background, `--primary-foreground` label.
- **Chip:** pill, pastel fill, dark label.
- **Audit:** markdown, with the working notes and the unsent message left out of the page.

## Do's and Don'ts

- Do keep one orange control per view.
- Do leave the center of the homepage white so the serif headline stays sharp.
- Do not invent a testimonial, a rating, or a citation count.
- Do not publish the sections "Ce qu'il ne faut pas lui dire" or "Message non envoyé".
- Do not add a second accent button, a dark theme, or a card grid of icons.
