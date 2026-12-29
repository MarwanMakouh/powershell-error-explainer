# Live testresultaten

Automatisch gemaakt door `npm run test:live` op 2026-12-29.

API: https://powershell-error-explainer.marwan-makouh.workers.dev

| Test | Verwacht | Resultaat |
|---|---|---|
| `GET /` | 200 met JSON en CORS | ✅ 200 |
| `POST /explain`: Typefout in cmdlet | 200 met summary, cause, fix, example en CORS | ✅ 200 in 3.4 s |
| `POST /explain`: Bestand bestaat niet | 200 met summary, cause, fix, example en CORS | ✅ 200 in 3.6 s |
| `POST /explain`: Methode op null | 200 met summary, cause, fix, example en CORS | ✅ 200 in 13.1 s |
| Ongeldige JSON | 400 `invalid_json` met CORS | ✅ 400 `invalid_json` |
| Lege error | 400 `missing_error` met CORS | ✅ 400 `missing_error` |
| Error van 2001 tekens | 400 `error_too_long` met CORS | ✅ 400 `error_too_long` |
| Command van 501 tekens | 400 `command_too_long` met CORS | ✅ 400 `command_too_long` |
| Onbekende route | 404 `not_found` met CORS | ✅ 404 `not_found` |
| `GET /explain` | 405 `method_not_allowed` met CORS | ✅ 405 `method_not_allowed` |
| Content-Type `text/plain` | 415 `unsupported_media_type` met CORS | ✅ 415 `unsupported_media_type` |
| `OPTIONS /explain` | 204, POST en Content-Type toegestaan | ✅ 204 |
| Te veel requests | 429 `rate_limited` met Retry-After en CORS | ✅ 429, Retry-After: 60, na 16 extra requests |

## Voorbeeldverzoek

`POST https://powershell-error-explainer.marwan-makouh.workers.dev/explain` met `Content-Type: application/json`

```json
{
  "error": "Get-Servce : The term 'Get-Servce' is not recognized as the name of a cmdlet, function, script file, or operable\nprogram. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.\nAt line:1 char:1\n+ Get-Servce -Name Spooler\n+ ~~~~~~~~~~\n    + CategoryInfo          : ObjectNotFound: (Get-Servce:String) [], CommandNotFoundException\n    + FullyQualifiedErrorId : CommandNotFoundException",
  "command": "Get-Servce -Name Spooler"
}
```

## Echt antwoord

```json
{
  "summary": "De opdracht die je hebt getypt bestaat niet.",
  "cause": "Je hebt een typfout gemaakt in de naam van het commando. Je schreef 'Get-Servce' in plaats van 'Get-Service'.",
  "fix": [
    "Controleer de spelling van je commando.",
    "Gebruik de juiste naam voor de cmdlet."
  ],
  "example": "Get-Service -Name Spooler"
}
```
