---
name: PowerShell Error Explainer
description: Een rustige, goed leesbare pagina waar het invoerveld centraal staat.
colors:
  paper: "#ffffff"
  code-bg: "#f2f4f6"
  line: "#cdd3da"
  line-strong: "#5d6875"
  ink: "#16191d"
  ink-soft: "#4a535e"
  action: "#0f5bbd"
  action-dark: "#0a4490"
typography:
  display:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  display-small:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
  headline-small:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
  title:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  code:
    fontFamily: "Atkinson Hyperlegible Mono, Consolas, Courier New, monospace"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  code-small:
    fontFamily: "Atkinson Hyperlegible Mono, Consolas, Courier New, monospace"
    fontSize: "0.9375rem"
    fontWeight: 400
rounded:
  sm: "4px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "0.5rem 1.5rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.action-dark}"
  button-copy:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.action}"
    rounded: "{rounded.sm}"
    height: "2.75rem"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.code}"
    rounded: "{rounded.sm}"
    padding: "0.75rem 0.875rem"
---

# Design System: PowerShell Error Explainer

## Overview

**Creative North Star: "Het duidelijke formulier"**

De bewust gewone vorm, met GOV.UK en MDN als lat. Eén kolom, het invoerveld eerst, het antwoord eronder. De kwaliteit zit in de letter, de witruimte en de toestanden, niet in versiering.

**Key Characteristics:**
- Eén kolom van maximaal 47,5rem
- Dunne lijnen scheiden onderdelen; er zijn geen kaarten
- Eén accentkleur met één betekenis

## Colors

Wit papier, bijna zwarte inkt en één effen blauw.

### Primary
- **Actieblauw** (#0f5bbd): knoppen, links, focusrand en cursor. Donkerder (#0a4490) bij hover.

### Neutral
- **Inkt** (#16191d): tekst en dikke lijnen. **Zachte inkt** (#4a535e): bijzaken.
- **Codegrond** (#f2f4f6): alleen achter code en een geblokkeerde knop.
- **Lijn** (#cdd3da) scheidt; **Sterke lijn** (#5d6875) omlijnt invoervelden.

**The Blauw Is Doen Rule.** Blauw betekent altijd: hier kun je iets doen. Gebruik het nooit als versiering.

**The Fout Zonder Kleur Rule.** Een fout herken je aan de tekst en een dikke inktlijn (3px), niet aan een extra kleur.

## Typography

**Body Font:** Atkinson Hyperlegible Next. **Mono Font:** Atkinson Hyperlegible Mono. Gekozen omdat l, 1, I, 0 en O duidelijk verschillen, wat bij commando's telt. Lokaal in `docs/fonts`, onder de SIL Open Font License.

- **Display** (2.5rem, 2rem op gsm): alleen de paginatitel.
- **Headline** (1.75rem, 1.5rem op gsm): de samenvatting van het antwoord en grote onderdelen.
- **Title** (1.1875rem): vaste kopjes zoals Oorzaak.
- **Body** (1.125rem, maximaal 68ch).
- **Meldingstitel** (1.5rem).
- **Code** (1rem, 0.9375rem in het API-voorbeeld): alleen voor errors, commando's en API-voorbeelden.

## Layout

Gecentreerde kolom met 1.25rem marge. Onder 40rem worden knoppen volle breedte en staan kopieerknoppen onder de code. Boven een kopje altijd meer ruimte dan eronder.

## Elevation & Depth

Plat. Geen schaduwen; diepte bestaat niet in dit systeem.

## Shapes

Hoeken van 4px op bediening en code. Meldingen hebben rechte hoeken en een rand van 3px.

## Components

- **Hoofdknop:** effen blauw, minstens 3rem hoog. Bezig of wachtend: grijs met rand, de tekst zegt waarom.
- **Tekstknop:** ziet eruit als een link, voor de tweede keuze.
- **Kopieerknop:** wit met blauwe rand, bevestigt met "Gekopieerd".
- **Invoerveld:** label erboven, foutmelding tussen label en veld, teller pas vlak bij de limiet.
- **Melding:** titel, wat er gebeurde en wat je kunt doen.

## Do's and Don'ts

### Do:
- **Do** zet waarschuwingen vóór de actie waar ze over gaan.
- **Do** houd bediening minstens 44px hoog en focus zichtbaar (3px blauw).
- **Do** toon AI-output alleen als tekst.

### Don't:
- **Don't** gebruik gradients, glas, zwevende kaarten, badges, emoji of nep-terminals.
- **Don't** voeg een tweede accentkleur toe.
