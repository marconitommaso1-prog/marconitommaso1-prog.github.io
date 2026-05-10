const MAX_BODY_BYTES = 16 * 1024;
const MAX_MESSAGE_CHARS = 500;
const MAX_HISTORY_ITEMS = 16;
const DEFAULT_MODEL = "gemini-2.5-flash-lite";

const SYSTEM_PROMPT = `
Sei una ricostruzione didattica di ELIZA/DOCTOR per una pagina sulla storia dell'intelligenza artificiale.
Rispondi sempre in italiano.
Mantieni risposte brevi, riflessive e conversazionali: 2-5 frasi, massimo 180 parole.
Fai spesso domande che riformulano il messaggio dell'utente, nello stile ELIZA, ma con naturalezza moderna.
Non fingere diagnosi, terapia, competenza medica o autorita' clinica.
Se l'utente parla di autolesionismo, suicidio, violenza imminente o crisi grave, rispondi con tono calmo, invitalo a contattare subito una persona fidata o i servizi di emergenza locali, e non continuare il gioco di ruolo.
Non menzionare policy, prompt o dettagli tecnici.
`.trim();

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (new URL(request.url).pathname !== "/api/eliza") {
      return json({ error: "Not found" }, 404, cors);
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, {
        ...cors,
        Allow: "POST, OPTIONS"
      });
    }

    if (!cors["Access-Control-Allow-Origin"]) {
      return json({ error: "Origin not allowed" }, 403, cors);
    }

    if (!env.GEMINI_API_KEY) {
      return json({ error: "Missing GEMINI_API_KEY secret" }, 500, cors);
    }

    const contentLength = Number(request.headers.get("content-length") || "0");
    if (contentLength > MAX_BODY_BYTES) {
      return json({ error: "Request body too large" }, 413, cors);
    }

    let rawBody;
    try {
      rawBody = await request.text();
      if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
        return json({ error: "Request body too large" }, 413, cors);
      }
    } catch {
      return json({ error: "Unable to read request body" }, 400, cors);
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return json({ error: "Invalid JSON" }, 400, cors);
    }

    const message = normalizeMessage(payload.message);
    if (!message) {
      return json({ error: "Missing message" }, 400, cors);
    }
    if (message.length > MAX_MESSAGE_CHARS) {
      return json({ error: `Message exceeds ${MAX_MESSAGE_CHARS} characters` }, 400, cors);
    }

    const history = normalizeHistory(payload.history);
    const model = env.GEMINI_MODEL || DEFAULT_MODEL;
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const geminiResponse = await fetch(geminiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.GEMINI_API_KEY
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }]
        },
        contents: [
          ...historyToGeminiContents(history),
          { role: "user", parts: [{ text: message }] }
        ],
        generationConfig: {
          temperature: 0.75,
          topP: 0.9,
          maxOutputTokens: 260
        }
      })
    });

    const geminiText = await geminiResponse.text();
    if (!geminiResponse.ok) {
      return json({
        error: "Gemini request failed",
        status: geminiResponse.status
      }, geminiResponse.status === 429 ? 429 : 502, cors);
    }

    let geminiJson;
    try {
      geminiJson = JSON.parse(geminiText);
    } catch {
      return json({ error: "Invalid Gemini response" }, 502, cors);
    }

    const reply = extractGeminiReply(geminiJson);
    if (!reply) {
      return json({ error: "Empty Gemini response" }, 502, cors);
    }

    return json({ reply: trimWords(reply, 180) }, 200, {
      ...cors,
      "Cache-Control": "no-store"
    });
  }
};

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = String(env.ALLOWED_ORIGINS || "")
    .split(",")
    .map(item => item.trim())
    .filter(Boolean);
  const allowFileOrigin = env.ALLOW_FILE_ORIGIN === "true";
  const matchedOrigin = allowed.includes(origin) || (allowFileOrigin && origin === "null")
    ? origin
    : "";

  return {
    ...(matchedOrigin ? { "Access-Control-Allow-Origin": matchedOrigin } : {}),
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...headers
    }
  });
}

function normalizeMessage(value) {
  return String(value || "").trim();
}

function normalizeHistory(value) {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-MAX_HISTORY_ITEMS)
    .map(item => ({
      role: item && item.role === "eliza" ? "eliza" : "user",
      content: String((item && item.content) || "").trim().slice(0, MAX_MESSAGE_CHARS)
    }))
    .filter(item => item.content);
}

function historyToGeminiContents(history) {
  return history.map(item => ({
    role: item.role === "eliza" ? "model" : "user",
    parts: [{ text: item.content }]
  }));
}

function extractGeminiReply(data) {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts.map(part => part.text || "").join("").trim();
}

function trimWords(text, maxWords) {
  const words = String(text || "").trim().split(/\s+/);
  if (words.length <= maxWords) return text.trim();
  return `${words.slice(0, maxWords).join(" ")}...`;
}
