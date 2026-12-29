const INFO = {
  name: "PowerShell Error Explainer",
  description: "Plak een PowerShell-error en krijg een korte uitleg.",
  endpoints: [
    { method: "GET", path: "/", description: "Informatie over deze API" },
  ],
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);

    if (request.method === "GET" && pathname === "/") {
      return json(INFO);
    }

    return json(
      { error: "not_found", message: `Route niet gevonden: ${request.method} ${pathname}` },
      404,
    );
  },
};
