# Lavori Da Fare - Stato Compattato

Questo memo riassume lo stato attuale del progetto e i lavori ancora aperti, con enfasi su quanto emerso nell'ultima review.

## Stato Attuale

- La demo ELIZA e' collegata al Worker Cloudflare.
- Fix locali applicati il 2026-05-10:
  - payload REST Gemini corretto da `systemInstruction` a `system_instruction`;
  - router aggiornato con listener `popstate` per browser Indietro/Avanti.
- Deploy Worker completato il 2026-05-10, versione finale pulita:
  - `ea885a49-e33d-4754-b752-0c4aee4d77f9`
- Test live post-deploy:
  - CORS ok per `https://marconitommaso1-prog.github.io`;
  - dopo nuovo `wrangler.cmd secret put GEMINI_API_KEY` con chiave trascritta manualmente, Gemini risponde correttamente;
  - endpoint `/api/eliza` testato con `200 OK` e body `{"reply":"Ciao! Come posso esserti utile oggi?"}`.
- Preparazione GitHub Pages:
  - creata copia pubblicabile `index.html` da `index (4).html`;
  - `index.html` e `index (4).html` hanno hash SHA256 identico;
  - parsing JS di `index.html` ok.
- Pubblicazione GitHub Pages completata:
  - repository pubblico: `https://github.com/marconitommaso1-prog/marconitommaso1-prog.github.io`;
  - sito pubblico: `https://marconitommaso1-prog.github.io/`;
  - branch Pages: `main`, path `/`;
  - build Pages completata con `200 OK`.
- Il Worker e' deployato su:

```text
https://storiaai-eliza-proxy.storiaai.workers.dev
```

- L'HTML punta gia' al proxy corretto:

```js
const ELIZA_API_ENDPOINT = 'https://storiaai-eliza-proxy.storiaai.workers.dev/api/eliza';
```

- Il CORS e' configurato per:

```text
https://marconitommaso1-prog.github.io
```

- La struttura HTML e' attualmente una mini-SPA a sezioni con navigazione interna, menu hamburger, pager, progress rail e chat ELIZA.

## Lavori Prioritari

### 1. Correggere il payload REST verso Gemini

**Priorita': alta - completato e deployato**

Nel Worker, la chiamata a Gemini usa:

```js
systemInstruction: {
  parts: [{ text: SYSTEM_PROMPT }]
}
```

Per la REST API di Gemini, la forma attesa nei documenti ufficiali e' `system_instruction` con underscore, non `systemInstruction`.

Effetto osservato prima del deploy:
- chiamata al Worker raggiunta correttamente
- CORS ok
- risposta dal Worker: `502`
- conclusione: il blocco e' nel body inviato a Gemini, non nell'HTML

Esito post-deploy:
- il payload e' stato corretto e pubblicato;
- un test diagnostico temporaneo ha mostrato il messaggio Gemini: `API key not valid. Please pass a valid API key.`;
- il secret e' stato poi ricaricato manualmente via Wrangler e il test live ha ricevuto una risposta Gemini valida;
- il Worker e' stato poi ripubblicato senza diagnostica esposta.

File corretto:
- [worker/src/index.js](/c:/Users/marco/Desktop/storiaAI/worker/src/index.js:84)

Fonte ufficiale:
- https://ai.google.dev/gemini-api/docs/text-generation

### 2. Sistemare la navigazione browser back/forward

**Priorita': media - completato in locale**

Il router usa `history.pushState()` per cambiare pagina, ma al momento ascolta solo `hashchange`.

Rischio:
- i click interni funzionano
- ma il tasto Indietro/Avanti del browser puo' non riallineare correttamente la pagina visibile con l'hash corrente

Soluzione applicata:
- aggiunto un listener `popstate` che richiama `syncFromHash()`

File corretto:
- [index (4).html](/c:/Users/marco/Desktop/storiaAI/index%20(4).html:2984)
- [index (4).html](/c:/Users/marco/Desktop/storiaAI/index%20(4).html:3031)

## Verifiche Gia' Passate

- Nessuna API key nel sorgente HTML.
- Nessun `innerHTML` per testo utente.
- Nessun `localStorage` o `sessionStorage`.
- Nessun `id` duplicato.
- Link esterni con `rel="noopener noreferrer"`.
- I target interni e i `data-target` risultano coerenti.
- Il parser JS passa con `node --check`.

## Cose Da Non Toccare

- Non reinserire secret o API key nell'HTML.
- Non cambiare `ELIZA_API_ENDPOINT` se non serve.
- Non rimuovere il fallback locale ELIZA.
- Non reintrodurre `innerHTML` per contenuti provenienti dall'utente.
- Non modificare `worker/wrangler.toml` senza rivedere CORS e deploy.

## Prossimo Passo Consigliato

1. Provare manualmente la chat dal browser sulla pagina pubblicata.
2. Verificare Indietro/Avanti del browser tra hash diversi della mini-SPA.
