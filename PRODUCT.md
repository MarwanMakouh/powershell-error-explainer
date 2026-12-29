# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Statische HTML, CSS en JavaScript in `/docs`, op GitHub Pages. Geen frameworks. (Vastgelegd door de gebruiker.)

## Users

Studenten en beginnende IT'ers die vastzitten op een PowerShell-error. Ze hebben de foutmelding voor zich, begrijpen de Engelse tekst niet helemaal en willen verder met hun opdracht.

## Product Purpose

Je plakt een PowerShell-error, eventueel met het commando, en krijgt in eenvoudig Nederlands: wat er mis is, waarom, wat je moet doen en een commando dat helpt. Het is gelukt als de bezoeker de fout begrijpt en weet wat de volgende stap is.

## Positioning

Een korte uitleg in gewoon Nederlands met een vaste opbouw (uitleg, oorzaak, maximaal drie stappen, commando), via een website en een openbare API zonder account.

## Operating Context

De bezoeker wisselt tussen een PowerShell-venster en de browser en plakt tekst heen en weer. Meestal op een laptop of desktop, soms op een gsm. Fouten zijn vaak lang, met vaste-breedte-uitlijning.

## Capabilities and Constraints

- API: `POST https://powershell-error-explainer.marwan-makouh.workers.dev/explain`
- `error` is verplicht, maximaal 2000 tekens. `command` is optioneel, maximaal 500 tekens
- Antwoord: `summary` (1 zin), `cause` (max 2 zinnen), `fix` (1 tot 3 stappen), `example` (commando of null)
- Fouten: 400, 404, 405, 415, 429 (met Retry-After) en 502, altijd als `{ "error": { "code", "message" } }`
- Een antwoord duurt meestal 2 tot 5 seconden, soms langer; de API stopt na 30 seconden
- Ongeveer 10 aanvragen per minuut per IP-adres
- AI-output wordt alleen als tekst getoond, nooit als HTML

## Brand Commitments

- Naam: PowerShell Error Explainer
- Taal: korte, gewone Nederlandse zinnen. Geen marketingtaal
- Richting van de gebruiker: een helder technisch naslagwerk met sterke typografie, het invoerveld centraal, één accentkleur met een duidelijke functie
- Uitgesloten door de gebruiker: paarse of blauwe gradients, glaseffecten, zwevende kaarten, rijen van drie identieke kaarten, emoji's als iconen, badges boven titels, neon op zwart, nep-terminalvensters, een grote hero

## Evidence on Hand

- Echte verzoeken en antwoorden: `api/test/live-results.md`
- Er zijn geen gebruikerscijfers, reviews of logo's. Verzin ze niet

## Product Principles

1. Direct bruikbaar: het invoerveld is het eerste wat je kunt doen.
2. Eerlijk: zeg dat een AI-antwoord fout kan zijn en waarschuw voor het plakken van geheimen.
3. Eén duidelijke volgende stap, ook als er iets misgaat.
4. Uitleg voor beginners, zonder vakjargon dat niet nodig is.

## Accessibility & Inclusion

Volledig met toetsenbord te gebruiken, bruikbaar op gsm, voldoende contrast (doel: WCAG 2.2 AA).
