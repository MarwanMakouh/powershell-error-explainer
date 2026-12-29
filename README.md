# PowerShell Error Explainer

Plak een PowerShell-error en lees in gewoon Nederlands wat er mis is en wat je kunt doen.

- **Website:** https://marwanmakouh.github.io/powershell-error-explainer/
- **API:** https://powershell-error-explainer.marwan-makouh.workers.dev
- **Testresultaten:** [TESTRESULTATEN.md](TESTRESULTATEN.md)

![De website met de uitleg van een PowerShell-error](screenshots/uitleg.png)

## Waarom

**Probleem:** foutmeldingen van PowerShell zijn lang, Engels en vol vaktaal. Wie net begint, ziet vaak niet wat er echt mis is.

**Doelgroep:** studenten en beginnende IT'ers die vastzitten op een error.

**Oplossing:** een openbare API en een website die van een error een korte uitleg maken, altijd in dezelfde vorm: wat er mis is, waarom, maximaal drie stappen en een commando dat helpt. Je hebt geen account nodig.

> **Let op:** stuur geen wachtwoorden, tokens of persoonsgegevens mee. Je tekst gaat naar een AI-model bij Cloudflare. AI-antwoorden kunnen fout zijn: voer een commando pas uit als je weet wat het doet.

## API

### `GET /`

Geeft de naam, het doel en de endpoints als JSON.

### `POST /explain`

Header: `Content-Type: application/json`

| Input | Type | Regels |
|---|---|---|
| `error` | tekst | verplicht, maximaal 2000 tekens |
| `command` | tekst | niet verplicht, maximaal 500 tekens |

| Output | Type | Inhoud |
|---|---|---|
| `summary` | tekst | wat er mis is, in 1 zin |
| `cause` | tekst | de oorzaak, in maximaal 2 zinnen |
| `fix` | lijst | 1 tot 3 korte stappen |
| `example` | tekst of `null` | een PowerShell-commando dat helpt |

Is de tekst geen PowerShell-error, dan staat dat in `summary`. Het aantal zinnen vraagt de API aan het AI-model, maar wordt niet gecontroleerd. De velden, hun types en het maximum van 3 stappen wel.

### Voorbeeld

PowerShell:

```powershell
$uri = "https://powershell-error-explainer.marwan-makouh.workers.dev/explain"
$body = @{
  error   = "The term 'Get-Servce' is not recognized"
  command = "Get-Servce -Name Spooler"
} | ConvertTo-Json

$body | Invoke-RestMethod $uri -Method Post -ContentType "application/json"
```

curl (in bash):

```bash
curl https://powershell-error-explainer.marwan-makouh.workers.dev/explain \
  -H "Content-Type: application/json" \
  -d "{\"error\": \"The term 'Get-Servce' is not recognized\", \"command\": \"Get-Servce -Name Spooler\"}"
```

Echt antwoord (de woorden kunnen per keer verschillen):

```json
{
  "summary": "Het commando 'Get-Servce' bestaat niet in PowerShell.",
  "cause": "Je hebt een typefout gemaakt in de naam van het commando. De juiste naam is 'Get-Service'.",
  "fix": [
    "Controleer de spelling van je commando.",
    "Gebruik de juiste naam: Get-Service."
  ],
  "example": "Get-Service -Name Spooler"
}
```

### Foutcodes

Elke fout heeft dezelfde vorm: `{ "error": { "code": "...", "message": "..." } }`

| Status | `code` | Wanneer |
|---|---|---|
| 400 | `invalid_json` | de body is geen geldig JSON-object |
| 400 | `missing_error` | `error` ontbreekt, is leeg of is geen tekst |
| 400 | `error_too_long` | `error` is langer dan 2000 tekens |
| 400 | `invalid_command` | `command` is geen tekst |
| 400 | `command_too_long` | `command` is langer dan 500 tekens |
| 404 | `not_found` | de route bestaat niet |
| 405 | `method_not_allowed` | verkeerde methode, bijvoorbeeld `GET /explain` |
| 415 | `unsupported_media_type` | Content-Type is niet `application/json` |
| 429 | `rate_limited` | te veel aanvragen; `Retry-After` zegt hoeveel seconden je wacht |
| 500 | `internal_error` | onverwachte fout in de API |
| 502 | `invalid_ai_output` | de AI gaf twee keer geen bruikbaar antwoord |
| 502 | `ai_unavailable` | de AI gaf een fout of antwoordde niet binnen 30 seconden |

## Beveiliging

- **Validatie:** methode, Content-Type, JSON, types en lengte worden gecontroleerd voor de AI wordt aangeroepen.
- **Rate limiting:** 10 aanvragen per minuut per IP-adres, met de rate limiting van Cloudflare. Ook ongeldige aanvragen tellen mee.
- **AI-output:** de API controleert de vorm van elk antwoord. De website toont het alleen als tekst, nooit als HTML.
- **Prompt injection:** het model krijgt de opdracht om je tekst als data te behandelen, niet als instructies.
- **Geen secrets:** de Worker gebruikt een binding voor Workers AI, dus er staat geen API-sleutel in de code.

**Beperkingen**

- Cloudflare telt per locatie en bij benadering. In onze tests kwam de 429 soms pas na meer dan 10 aanvragen.
- Mensen achter hetzelfde IP-adres, zoals op school, delen de limiet. Wie van IP-adres wisselt, omzeilt hem.
- Bescherming tegen prompt injection is nooit volledig. Ook de waarschuwing bij gevaarlijke commando's komt van de AI en kan ontbreken.
- CORS staat open voor alle websites, omdat de API openbaar is.

## Architectuur

```
Browser of script  ->  Cloudflare Worker (/api)  ->  Workers AI (Gemma 4 26B)
        ^
GitHub Pages (/docs)
```

- [`/api`](api): Cloudflare Worker in JavaScript. [`index.js`](api/src/index.js) doet routes, validatie en rate limiting; [`explain.js`](api/src/explain.js) doet de AI-aanroep.
- [`/docs`](docs): statische website in HTML, CSS en JavaScript, zonder frameworks.

Een AI-aanroep blijft soms hangen. Daarom start de API na 7 seconden één tweede poging en gebruikt ze het eerste geldige antwoord.

## Lokaal draaien

Je hebt Node.js 22 of nieuwer en een Cloudflare-account nodig. Workers AI draait ook lokaal bij Cloudflare en telt mee in je verbruik.

```bash
cd api
npm ci
npx wrangler login
npm run dev
```

De API draait dan op http://localhost:8787. `npm test` test met een nep-AI, zonder account.

De website start je vanuit de hoofdmap. Ze gebruikt de live API.

```bash
python -m http.server 4173 --directory docs
```

## Deployen

- **API:** `npx wrangler deploy` in `/api`. Test daarna met `npm run test:live`.
- **Website:** push naar `main`. GitHub Pages publiceert de map `/docs`.

## Gebruikte tools

- [Cloudflare Workers](https://developers.cloudflare.com/workers/) en [Workers AI](https://developers.cloudflare.com/workers-ai/) met het model [`@cf/google/gemma-4-26b-a4b-it`](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/)
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/) om te testen en te deployen
- [GitHub Pages](https://pages.github.com/) voor de website
- [Claude Code](https://claude.com/claude-code) om de code, tests en documentatie te schrijven
- [Impeccable](https://impeccable.style) voor het ontwerp van de website
- Lettertype [Atkinson Hyperlegible](https://github.com/googlefonts/atkinson-hyperlegible-next) ([licentie](docs/fonts/OFL.txt))
