import { explain, InvalidAiOutputError } from "./explain.js";

const MAX_ERROR_LENGTH = 2000;
const MAX_COMMAND_LENGTH = 500;
const RATE_LIMIT_PERIOD_SECONDS = 60;

const INFO = {
  name: "PowerShell Error Explainer",
  description: "Plak een PowerShell-error en krijg een korte uitleg.",
  endpoints: [
    { method: "GET", path: "/", description: "Informatie over deze API" },
    {
      method: "POST",
      path: "/explain",
      description: "Legt een PowerShell-error uit in eenvoudig Nederlands",
      body: {
        error: `verplicht, max ${MAX_ERROR_LENGTH} tekens`,
        command: `optioneel, max ${MAX_COMMAND_LENGTH} tekens`,
      },
    },
  ],
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Expose-Headers": "Retry-After",
  "Access-Control-Max-Age": "86400",
};

class HttpError extends Error {
  constructor(status, code, message, headers = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.headers = headers;
  }
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...headers,
    },
  });
}

async function readInput(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "invalid_json", "De body is geen geldige JSON.");
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "invalid_json", "De body moet een JSON-object zijn.");
  }

  const { error, command = null } = body;
  if (typeof error !== "string" || error.trim() === "") {
    throw new HttpError(400, "missing_error", 'Het veld "error" is verplicht en mag niet leeg zijn.');
  }
  if (error.length > MAX_ERROR_LENGTH) {
    throw new HttpError(400, "error_too_long", `Het veld "error" mag maximaal ${MAX_ERROR_LENGTH} tekens zijn.`);
  }
  if (command !== null && typeof command !== "string") {
    throw new HttpError(400, "invalid_command", 'Het veld "command" moet tekst zijn.');
  }
  if (command !== null && command.length > MAX_COMMAND_LENGTH) {
    throw new HttpError(400, "command_too_long", `Het veld "command" mag maximaal ${MAX_COMMAND_LENGTH} tekens zijn.`);
  }
  return { error, command };
}

async function handleExplain(request, env) {
  const mediaType = (request.headers.get("Content-Type") ?? "").split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json") {
    throw new HttpError(415, "unsupported_media_type", "Gebruik Content-Type: application/json.");
  }

  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const { success } = await env.RATE_LIMITER.limit({ key: ip });
  if (!success) {
    throw new HttpError(429, "rate_limited", "Te veel aanvragen. Probeer het over een minuut opnieuw.", {
      "Retry-After": String(RATE_LIMIT_PERIOD_SECONDS),
    });
  }

  const input = await readInput(request);

  try {
    return json(await explain(env.AI, input));
  } catch (err) {
    console.error("AI-fout:", err);
    if (err instanceof InvalidAiOutputError) {
      throw new HttpError(502, "invalid_ai_output", "De AI gaf een ongeldig antwoord. Probeer het opnieuw.");
    }
    throw new HttpError(502, "ai_unavailable", "De AI is nu niet bereikbaar. Probeer het later opnieuw.");
  }
}

const ROUTES = {
  "/": { method: "GET", handler: () => json(INFO) },
  "/explain": { method: "POST", handler: handleExplain },
};

async function route(request, env) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const { pathname } = new URL(request.url);
  const match = Object.hasOwn(ROUTES, pathname) ? ROUTES[pathname] : null;
  if (!match) {
    throw new HttpError(404, "not_found", `Route niet gevonden: ${pathname}`);
  }
  if (request.method !== match.method) {
    throw new HttpError(405, "method_not_allowed", `Gebruik ${match.method} voor ${pathname}.`, {
      Allow: `${match.method}, OPTIONS`,
    });
  }
  return match.handler(request, env);
}

export default {
  async fetch(request, env) {
    try {
      return await route(request, env);
    } catch (err) {
      if (err instanceof HttpError) {
        return json({ error: { code: err.code, message: err.message } }, err.status, err.headers);
      }
      console.error("Onverwachte fout:", err);
      return json({ error: { code: "internal_error", message: "Er ging iets mis op de server." } }, 500);
    }
  },
};
