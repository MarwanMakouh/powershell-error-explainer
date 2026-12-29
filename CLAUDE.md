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

Wrangler staat vast op 4.158.x: vanaf 4.159 is Node >= 22.12 nodig en vanaf
4.173 Node >= 22.19, terwijl op deze machine Node 22.9 staat.

## Werkafspraken

- Claude test alles zelf door het echt uit te voeren. Vraag de gebruiker niet om te testen
- Los fouten zelf op en test opnieuw voor je verdergaat
- Toon na elke stap een korte tabel: test, verwacht, resultaat
- Beweer nooit dat iets werkt als je het niet hebt uitgevoerd
- Commit en push naar main na elke geslaagde stap. Commit nooit secrets
- Vraag de gebruiker alleen iets als die moet inloggen of een keuze moet maken
