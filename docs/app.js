"use strict";

const API_URL = "https://powershell-error-explainer.marwan-makouh.workers.dev/explain";
const TIMEOUT_MS = 40_000; // de API stopt zelf na 30 seconden
const SLOW_MS = 8_000;
const DEFAULT_WAIT_SECONDS = 60;

const LIMITS = { error: 2000, command: 500 };

const SAMPLES = [
  {
    command: "Get-Servce -Name Spooler",
    error: `Get-Servce : The term 'Get-Servce' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.
At line:1 char:1
+ Get-Servce -Name Spooler
+ ~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Get-Servce:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CommandNotFoundException`,
  },
  {
    command: "$x = $null; $x.ToString()",
    error: `You cannot call a method on a null-valued expression.
At line:1 char:13
+ $x = $null; $x.ToString()
+             ~~~~~~~~~~~~~
    + CategoryInfo          : InvalidOperation: (:) [], RuntimeException
    + FullyQualifiedErrorId : InvokeMethodOnNull`,
  },
];

const $ = (id) => document.getElementById(id);

const form = $("form");
const submit = $("submit");
const sample = $("sample");
const status = $("status");
const problem = $("problem");
const result = $("result");
const fields = { error: $("error"), command: $("command") };

let busy = false;
let waitTimer = null;
let sampleIndex = 0;
let ownText = null; // wat de bezoeker zelf had getypt voor het voorbeeld

/* Invoer */

function showFieldProblem(name, text) {
  const box = $(`${name}-problem`);
  box.textContent = text;
  box.hidden = text === "";
  if (text) {
    fields[name].setAttribute("aria-invalid", "true");
  } else {
    fields[name].removeAttribute("aria-invalid");
  }
}

function updateCount(name) {
  const length = fields[name].value.length;
  const limit = LIMITS[name];
  const box = $(`${name}-count`);
  box.hidden = length < limit * 0.9;
  box.classList.toggle("over", length > limit);
  box.textContent =
    length > limit
      ? `${length} van ${limit} tekens. Haal er ${length - limit} weg.`
      : `${length} van ${limit} tekens`;
}

function findProblem(name) {
  const { value } = fields[name];
  if (name === "error" && value.trim() === "") {
    return "plak eerst je foutmelding.";
  }
  if (value.length > LIMITS[name]) {
    return name === "error"
      ? `je foutmelding is te lang. Het maximum is ${LIMITS.error} tekens. De eerste regels zijn meestal genoeg.`
      : `je commando is te lang. Het maximum is ${LIMITS.command} tekens.`;
  }
  return "";
}

function validate() {
  let first = null;
  for (const name of Object.keys(fields)) {
    const text = findProblem(name);
    showFieldProblem(name, text);
    if (text && !first) first = fields[name];
  }
  first?.focus();
  return !first;
}

function setInput({ error, command }) {
  fields.error.value = error;
  fields.command.value = command;
  for (const name of Object.keys(fields)) {
    showFieldProblem(name, "");
    updateCount(name);
  }
}

function forgetSample() {
  ownText = null;
  sample.textContent = "Vul een voorbeeld in";
}

for (const name of Object.keys(fields)) {
  fields[name].addEventListener("input", () => {
    forgetSample();
    updateCount(name);
    if (fields[name].hasAttribute("aria-invalid")) {
      showFieldProblem(name, findProblem(name));
    }
  });
  fields[name].addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
}

// Een voorbeeld mag de eigen tekst van de bezoeker nooit wissen.
sample.addEventListener("click", () => {
  if (ownText) {
    const text = ownText;
    forgetSample();
    setInput(text);
    return;
  }
  const current = { error: fields.error.value, command: fields.command.value };
  const isSample = SAMPLES.some((s) => s.error === current.error && s.command === current.command);
  const isEmpty = current.error.trim() === "" && current.command.trim() === "";

  setInput(SAMPLES[sampleIndex]);
  sampleIndex = (sampleIndex + 1) % SAMPLES.length;

  if (!isSample && !isEmpty) {
    ownText = current;
    sample.textContent = "Zet mijn eigen tekst terug";
  } else {
    sample.textContent = "Vul een ander voorbeeld in";
  }
});

/* Uitvoer. Alles gaat via textContent: AI-output is nooit HTML. */

function showProblem(title, text) {
  $("problem-title").textContent = title;
  $("problem-text").textContent = text;
  problem.hidden = false;
  problem.scrollIntoView({ block: "nearest" });
}

function showResult(data) {
  $("summary").textContent = data.summary;
  $("cause").textContent = data.cause;
  $("fix").replaceChildren(
    ...data.fix.map((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      item.classList.toggle("caution", /^let op\b/i.test(step));
      return item;
    }),
  );
  $("example").textContent = data.example ?? "";
  $("example-block").hidden = data.example === null;

  result.hidden = false;
  $("summary").focus({ preventScroll: true });
  result.scrollIntoView({ block: "start" });
}

function isExplanation(data) {
  const isText = (value) => typeof value === "string" && value.trim() !== "";
  return (
    data !== null &&
    typeof data === "object" &&
    isText(data.summary) &&
    isText(data.cause) &&
    Array.isArray(data.fix) &&
    data.fix.length > 0 &&
    data.fix.every(isText) &&
    (data.example === null || isText(data.example))
  );
}

/* Aanvraag */

function setButton(label, disabled) {
  submit.textContent = label;
  if (disabled) {
    submit.setAttribute("aria-disabled", "true");
  } else {
    submit.removeAttribute("aria-disabled");
  }
}

function startWaiting(seconds) {
  const until = Date.now() + seconds * 1000;
  const tick = () => {
    const left = Math.ceil((until - Date.now()) / 1000);
    if (left > 0) {
      setButton(`Wacht nog ${left} s`, true);
      return;
    }
    clearInterval(waitTimer);
    waitTimer = null;
    setButton("Leg uit", false);
    problem.hidden = true;
    status.textContent = "Je kunt het opnieuw proberen.";
  };
  waitTimer = setInterval(tick, 1000);
  tick();
}

function handleFailure(response, data) {
  const code = data?.error?.code;
  if (response.status === 429) {
    const header = Number(response.headers.get("Retry-After"));
    const seconds = Number.isFinite(header) && header > 0 ? header : DEFAULT_WAIT_SECONDS;
    showProblem(
      "Even wachten",
      `Je hebt te veel aanvragen na elkaar gedaan. Over ${seconds} seconden kun je het opnieuw proberen. Je tekst blijft staan.`,
    );
    startWaiting(seconds);
  } else if (response.status === 400) {
    const message = typeof data?.error?.message === "string" ? data.error.message : "";
    showProblem("Je invoer klopt niet", message || "Controleer de foutmelding en het commando en probeer opnieuw.");
  } else if (response.status === 502) {
    showProblem(
      code === "invalid_ai_output" ? "De uitleg is mislukt" : "De AI antwoordt niet",
      "Dit ligt niet aan jouw tekst. Klik nog eens op Leg uit. Lukt het dan niet, probeer het over een paar minuten opnieuw.",
    );
  } else {
    showProblem("Er ging iets mis", `De server gaf een onverwacht antwoord (code ${response.status}). Probeer het later opnieuw.`);
  }
}

async function explain() {
  const error = fields.error.value;
  const command = fields.command.value.trim();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const slow = setTimeout(() => {
    status.textContent = "Dit duurt langer dan normaal. Nog even geduld.";
  }, SLOW_MS);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(command ? { error, command } : { error }),
      signal: controller.signal,
    });
    const data = await response.json().catch((err) => {
      if (controller.signal.aborted) throw err;
      return null;
    });
    status.textContent = "";
    setButton("Leg uit", false);

    if (!response.ok) {
      handleFailure(response, data);
    } else if (isExplanation(data)) {
      showResult(data);
    } else {
      showProblem("De uitleg is mislukt", "Het antwoord was onvolledig. Klik nog eens op Leg uit.");
    }
  } catch {
    status.textContent = "";
    setButton("Leg uit", false);
    if (controller.signal.aborted) {
      showProblem("Het duurt te lang", "Er kwam geen antwoord. Klik nog eens op Leg uit. Je tekst blijft staan.");
    } else {
      showProblem("Geen verbinding", "De server is niet bereikbaar. Controleer je internet en probeer het opnieuw. Je tekst blijft staan.");
    }
  } finally {
    clearTimeout(timeout);
    clearTimeout(slow);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy || waitTimer || !validate()) return;

  busy = true;
  problem.hidden = true;
  result.hidden = true;
  setButton("Bezig…", true);
  status.textContent = "Je error wordt bekeken. Dit duurt meestal 2 tot 5 seconden.";
  await explain();
  busy = false;
});

/* Kopiëren */

function selectText(element) {
  const range = document.createRange();
  range.selectNodeContents(element);
  const selection = getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

for (const button of document.querySelectorAll("[data-copy]")) {
  const label = button.firstElementChild;
  let reset;
  button.addEventListener("click", async () => {
    const source = $(button.dataset.copy);
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(source.textContent);
      label.textContent = "Gekopieerd";
    } catch {
      selectText(source);
      label.textContent = "Druk Ctrl+C";
    }
    $("copy-status").textContent = label.textContent;
    reset = setTimeout(() => {
      label.textContent = "Kopieer";
      $("copy-status").textContent = "";
    }, 2500);
  });
}

for (const name of Object.keys(fields)) updateCount(name); // na herladen kan er nog tekst staan
