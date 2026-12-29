// Test de gedeployde API en schrijft de resultaten naar test/live-results.md.
// Gebruik: npm run test:live
import { writeFileSync } from "node:fs";

const API = "https://powershell-error-explainer.marwan-makouh.workers.dev";
const ORIGIN = "https://marwanmakouh.github.io";

const ERRORS = [
  {
    name: "Typefout in cmdlet",
    command: "Get-Servce -Name Spooler",
    error: `Get-Servce : The term 'Get-Servce' is not recognized as the name of a cmdlet, function, script file, or operable
program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.
At line:1 char:1
+ Get-Servce -Name Spooler
+ ~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Get-Servce:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CommandNotFoundException`,
  },
  {
    name: "Bestand bestaat niet",
    command: "Get-Content C:\\bestaat\\niet.txt",
    error: `Get-Content : Cannot find path 'C:\\bestaat\\niet.txt' because it does not exist.
At line:1 char:1
+ Get-Content C:\\bestaat\\niet.txt
+ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (C:\\bestaat\\niet.txt:String) [Get-Content], ItemNotFoundException
    + FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.GetContentCommand`,
  },
  {
    name: "Methode op null",
    command: "$x = $null; $x.ToString()",
    error: `You cannot call a method on a null-valued expression.
At line:1 char:13
+ $x = $null; $x.ToString()
+             ~~~~~~~~~~~~~
    + CategoryInfo          : InvalidOperation: (:) [], RuntimeException
    + FullyQualifiedErrorId : InvokeMethodOnNull`,
  },
];

const rows = [];
let failed = 0;

function report(name, expected, ok, actual) {
  if (!ok) failed++;
  rows.push(`| ${name} | ${expected} | ${ok ? "✅" : "❌"} ${actual} |`);
  console.log(ok ? "OK  " : "FOUT", name, "|", expected, "|", actual);
}

async function send(path, { method = "GET", body, type = "application/json", headers = {} } = {}) {
  const started = Date.now();
  const res = await fetch(API + path, {
    method,
    headers: { Origin: ORIGIN, ...(body !== undefined && { "Content-Type": type }), ...headers },
    body: body === undefined || typeof body === "string" ? body : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {}
  return {
    status: res.status,
    data,
    headers: res.headers,
    cors: res.headers.get("Access-Control-Allow-Origin") === "*",
    ms: Date.now() - started,
  };
}

const isText = (v) => typeof v === "string" && v.trim() !== "";

const info = await send("/");
report(
  "`GET /`",
  "200 met JSON en CORS",
  info.status === 200 && isText(info.data?.name) && Array.isArray(info.data?.endpoints) && info.cors,
  `${info.status}`,
);

const explained = await Promise.all(
  ERRORS.map(({ error, command }) => send("/explain", { method: "POST", body: { error, command } })),
);
explained.forEach((r, i) => {
  const d = r.data ?? {};
  const complete =
    isText(d.summary) &&
    isText(d.cause) &&
    Array.isArray(d.fix) &&
    d.fix.length >= 1 &&
    d.fix.length <= 3 &&
    (d.example === null || isText(d.example));
  report(
    `\`POST /explain\`: ${ERRORS[i].name}`,
    "200 met summary, cause, fix, example en CORS",
    r.status === 200 && complete && r.cors,
    `${r.status} in ${(r.ms / 1000).toFixed(1)} s`,
  );
  console.log(JSON.stringify(d, null, 2));
});

const FAILURES = [
  ["Ongeldige JSON", 400, "invalid_json", "/explain", { method: "POST", body: "{fout" }],
  ["Lege error", 400, "missing_error", "/explain", { method: "POST", body: { error: " " } }],
  ["Error van 2001 tekens", 400, "error_too_long", "/explain", { method: "POST", body: { error: "a".repeat(2001) } }],
  ["Command van 501 tekens", 400, "command_too_long", "/explain", { method: "POST", body: { error: "x", command: "a".repeat(501) } }],
  ["Onbekende route", 404, "not_found", "/bestaat-niet"],
  ["`GET /explain`", 405, "method_not_allowed", "/explain"],
  ["Content-Type `text/plain`", 415, "unsupported_media_type", "/explain", { method: "POST", body: "x", type: "text/plain" }],
];
for (const [name, status, code, path, options] of FAILURES) {
  const r = await send(path, options);
  report(
    name,
    `${status} \`${code}\` met CORS`,
    r.status === status && r.data?.error?.code === code && isText(r.data.error.message) && r.cors,
    `${r.status} \`${r.data?.error?.code}\``,
  );
}

const preflight = await send("/explain", {
  method: "OPTIONS",
  headers: { "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type" },
});
report(
  "`OPTIONS /explain`",
  "204, POST en Content-Type toegestaan",
  preflight.status === 204 &&
    preflight.cors &&
    preflight.headers.get("Access-Control-Allow-Methods")?.includes("POST") &&
    /content-type/i.test(preflight.headers.get("Access-Control-Allow-Headers") ?? ""),
  `${preflight.status}`,
);

// Als laatste, want hierna is dit IP even geblokkeerd. Ongeldige JSON kost geen
// AI-gebruik. De limiet is bij benadering, dus we proberen er meer dan 10.
const MAX_ATTEMPTS = 60;
let limited = null;
let attempts = 0;
while (!limited && attempts < MAX_ATTEMPTS) {
  attempts++;
  const r = await send("/explain", { method: "POST", body: "{fout" });
  if (r.status === 429) limited = r;
}
report(
  "Te veel requests",
  "429 `rate_limited` met Retry-After en CORS",
  limited?.data?.error?.code === "rate_limited" && limited.headers.get("Retry-After") === "60" && limited.cors,
  limited
    ? `429, Retry-After: ${limited.headers.get("Retry-After")}, na ${attempts} extra requests`
    : `geen 429 na ${attempts} requests`,
);

const { error, command } = ERRORS[0];
writeFileSync(
  new URL("./live-results.md", import.meta.url),
  `# Live testresultaten

Automatisch gemaakt door \`npm run test:live\` op ${new Date().toISOString().slice(0, 10)}.

API: ${API}

| Test | Verwacht | Resultaat |
|---|---|---|
${rows.join("\n")}

## Voorbeeldverzoek

\`POST ${API}/explain\` met \`Content-Type: application/json\`

\`\`\`json
${JSON.stringify({ error, command }, null, 2)}
\`\`\`

## Echt antwoord

\`\`\`json
${JSON.stringify(explained[0].data, null, 2)}
\`\`\`
`,
);

console.log(failed ? `${failed} test(s) mislukt` : "Alles geslaagd");
process.exitCode = failed ? 1 : 0;
