# PowerShell Error Explainer

Een publieke AI-API en een website waar mensen een PowerShell-error plakken en
een korte uitleg krijgen.

## Vaste URL's

- Repo: https://github.com/MarwanMakouh/powershell-error-explainer
- API: https://powershell-error-explainer.marwan-makouh.workers.dev
- Website: https://marwanmakouh.github.io/powershell-error-explainer/

De Worker moet exact `powershell-error-explainer` heten.

## Architectuur

- `/api`: Cloudflare Worker in JavaScript met Workers AI
- `/docs`: statische website (HTML, CSS, JS) voor GitHub Pages
- Geen frameworks of onnodige dependencies

## Lokaal draaien

Vanuit `/api`: `npm ci` en daarna `npm run dev` (http://localhost:8787).
Workers AI draait ook lokaal op Cloudflare: log eerst in met `npx wrangler login`.
`npm test` test met een nep-AI, onder andere ongeldige AI-output.

De website: `python -m http.server 4173 --directory docs` (http://localhost:4173).
Ontwerpregels staan in `DESIGN.md`, doelgroep en productfeiten in `PRODUCT.md`.

## Deployen

Vanuit `/api`: `npx wrangler deploy`, daarna `npm run test:live`. Die test de live
API en schrijft voorbeeld en resultaten naar `api/test/live-results.md` (voor de README).

Wrangler staat vast op 4.158.x: vanaf 4.159 is Node >= 22.12 nodig en vanaf
4.173 Node >= 22.19, terwijl op deze machine Node 22.9 staat.

## Werkafspraken

- Claude test alles zelf door het echt uit te voeren. Vraag de gebruiker niet om te testen
- Los fouten zelf op en test opnieuw voor je verdergaat
- Toon na elke stap een korte tabel: test, verwacht, resultaat
- Beweer nooit dat iets werkt als je het niet hebt uitgevoerd
- Commit en push naar main na elke geslaagde stap. Commit nooit secrets
- Vraag de gebruiker alleen iets als die moet inloggen of een keuze moet maken

## Commits

- Auteur (lokaal in deze repo ingesteld, niet globaal): Marwan Makouh <marwan.makouh@student.ehb.be>
- Elke commit eindigt met precies deze co-authors, helemaal onderaan, na één
  lege regel en zonder lege regels ertussen:

  ```
  Co-authored-by: jarno-js <jarno.janssens@student.ehb.be>
  Co-authored-by: BrendDG <brend.de.greef@student.ehb.be>
  ```

- Voeg niemand anders toe: geen Claude, geen andere tools, geen
  "Generated with"-regels in commits of pull requests
- Controleer na elke commit met `git log -1 --format=full` of de auteur en
  beide co-authors kloppen, vóór het pushen
- Herschrijf nooit commits die al gepusht zijn
