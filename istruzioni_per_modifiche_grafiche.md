# Istruzioni per modifiche grafiche e di presentazione

Questo file serve come promemoria per chi modifica la grafica/presentazione del sito.

Obiettivo: migliorare estetica, layout, microcopy o presentazione senza rompere la demo ELIZA collegata a Gemini tramite Cloudflare Worker e senza compromettere la futura pubblicazione su GitHub Pages.

## Cose da non toccare

- Non inserire mai API key, token o secret dentro `index (4).html`, file `.md`, CSS o JS frontend.
- Non modificare o rimuovere il secret name `GEMINI_API_KEY` nel Worker.
- Non sostituire l'endpoint ELIZA nell'HTML, salvo richiesta esplicita:

```js
const ELIZA_API_ENDPOINT = 'https://storiaai-eliza-proxy.storiaai.workers.dev/api/eliza';
```

- Non rimuovere il fallback locale ELIZA: se il proxy LLM non risponde, la demo deve continuare a funzionare con risposte locali.
- Non reintrodurre `innerHTML` per testo utente o risposte generate: usare `textContent`, `createTextNode()` o DOM APIs sicure.
- Non usare `localStorage` o `sessionStorage` per salvare conversazioni o dati utente.
- Non cambiare `worker/wrangler.toml` senza motivo. In particolare mantenere:

```toml
ALLOWED_ORIGINS = "https://marconitommaso1-prog.github.io"
ALLOW_FILE_ORIGIN = "false"
```

- Non committare o pubblicare la cartella `.tools/`, `node_modules/`, `.wrangler/` o `.dev.vars`.

## Cose a cui stare attenti

- La demo chat dipende da questi id/classi:
  - `chat-window`
  - `chat-input`
  - `chat-send`
  - `chat-suggestions`
  - `chat-mode`
- Se cambi il markup della chat, aggiorna anche il JS corrispondente.
- Mantenere `role="log"`, `aria-live="polite"` e label/focus accessibili della chat.
- Mantenere il limite input a `maxlength="500"` oppure coordinare la modifica con `MAX_MESSAGE_CHARS` in `worker/src/index.js`.
- Il sito deve restare statico e compatibile con GitHub Pages: niente backend nel frontend, niente build obbligatoria.
- Se rinomini il file per la pubblicazione, usare `index.html`; GitHub Pages non usera' automaticamente `index (4).html` come homepage.
- Se modifichi animazioni/canvas, preserva `prefers-reduced-motion`.
- Se modifichi link esterni, mantenere `target="_blank"` con `rel="noopener noreferrer"`.
- Se aggiungi immagini o asset locali, usa percorsi relativi compatibili con GitHub Pages.

## Worker e deploy

Il Worker vive in:

```text
worker/
```

Endpoint pubblico:

```text
https://storiaai-eliza-proxy.storiaai.workers.dev/api/eliza
```

Il Worker chiama Gemini usando il secret Cloudflare `GEMINI_API_KEY`. La chiave vera non deve apparire in nessun file.

Per redeploy:

```powershell
cd C:\Users\marco\Desktop\storiaAI\worker
$env:Path = "C:\Users\marco\Desktop\storiaAI\.tools\node;C:\Users\marco\Desktop\storiaAI\.tools\npm-global;$env:Path"
wrangler.cmd deploy
```

## Checklist dopo modifiche

- Cercare nel progetto eventuali chiavi esposte: niente stringhe che iniziano con `AIza`.
- Verificare che `index (4).html` non contenga `.innerHTML` per messaggi chat.
- Verificare che `ELIZA_API_ENDPOINT` sia ancora corretto.
- Verificare che non ci siano id duplicati.
- Aprire la pagina e provare la chat:
  - se online su GitHub Pages deve usare il proxy LLM;
  - se locale e CORS blocca, deve usare fallback locale senza crash.
- Controllare layout mobile e focus da tastiera.

## File utili

- `index (4).html`: pagina principale e frontend della demo.
- `worker/src/index.js`: proxy Cloudflare verso Gemini.
- `worker/wrangler.toml`: configurazione Worker e CORS.
- `worker/README.md`: istruzioni operative per secret/deploy.
- `criticita_index_4.md`: report originale delle criticita gia' affrontate.
