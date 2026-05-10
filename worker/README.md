# ELIZA LLM Proxy

Cloudflare Worker che protegge la chiave Gemini e fornisce l'endpoint:

```text
POST /api/eliza
```

## Setup

Se Node/Wrangler sono stati installati in modalita' portabile nella cartella del progetto, apri PowerShell dalla root `storiaAI` e prepara la sessione con:

```powershell
$env:Path = "C:\Users\marco\Desktop\storiaAI\.tools\node;C:\Users\marco\Desktop\storiaAI\.tools\npm-global;$env:Path"
```

In PowerShell usa i comandi con estensione `.cmd` (`npm.cmd`, `wrangler.cmd`) se gli script `.ps1` vengono bloccati dalla execution policy.

1. Crea una API key Gemini in Google AI Studio.
2. `ALLOWED_ORIGINS` in `wrangler.toml` e' configurato per `https://marconitommaso1-prog.github.io`.
3. Imposta la chiave come secret:

```powershell
wrangler.cmd secret put GEMINI_API_KEY
```

4. Deploy:

```powershell
wrangler.cmd deploy
```

5. Copia l'URL del Worker in `ELIZA_API_ENDPOINT` dentro `index (4).html`, includendo `/api/eliza`.

Esempio:

```js
const ELIZA_API_ENDPOINT = 'https://storiaai-eliza-proxy.storiaai.workers.dev/api/eliza';
```

## Note sicurezza

- La chiave Gemini non deve mai essere inserita nell'HTML pubblicato su GitHub Pages.
- Il Worker accetta solo origini definite in `ALLOWED_ORIGINS`.
- Per test locali da `file://`, puoi impostare temporaneamente `ALLOW_FILE_ORIGIN = "true"`, poi rimetterlo a `"false"` prima del deploy pubblico.
