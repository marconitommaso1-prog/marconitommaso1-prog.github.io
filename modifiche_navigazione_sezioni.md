# Modifiche — Navigazione a sezioni e nuovi elementi grafici

> Intervento del **2026-05-10** su `index (4).html`. Trasformazione da scrolling continuo a esperienza a sezioni separate con menu hamburger, più aggiunta di decorazioni grafiche discrete coerenti con lo stile editoriale.

## Obiettivo

Ridurre lo "scrolling infinito" della pagina mantenendo lo scroll *interno* alla singola sezione corrente. Documento sempre aperto sulla sezione iniziale (hero). Aggiungere decorazioni discrete (movimento + statiche) in armonia con la palette ambra/oro/verde-grigio. Mantenere compatibilità con GitHub Pages e con tutti i vincoli definiti in `istruzioni_per_modifiche_grafiche.md`.

## Architettura

Single-file HTML autonomo trasformato in **mini-SPA con hash routing** all'interno dello stesso file. Le 9 sezioni narrative + footer originali sono state aggregate in **8 pagine** nascoste/visibili dinamicamente via CSS+JS.

### Mappa sezioni → 8 pagine

| #  | ID pagina        | Voce indice              | Contenuto aggregato                                    |
|----|------------------|--------------------------|--------------------------------------------------------|
| 01 | `inizio`         | Inizio                   | `header.hero`                                          |
| 02 | `tesi`           | Tesi & Definizione       | `.thesis` + `.chapter#definizione` (§01)               |
| 03 | `turing`         | Turing & ELIZA           | `.chapter#turing` (§02) + `.turing-demo` (chat)        |
| 04 | `dartmouth`      | Dartmouth & Cronologia   | `.chapter#dartmouth` (§03) + `.timeline-section`       |
| 05 | `paradigmi`      | Paradigmi                | `.paradigms` (§04)                                     |
| 06 | `applicazioni`   | Applicazioni             | `.applications` (§05)                                  |
| 07 | `governance`     | Governance               | `.governance` (§06)                                    |
| 08 | `conclusione`    | Conclusione              | `.closing` (§07) + `<footer>`                          |

Gli **id semantici interni** (`#definizione`, `#timeline`, ecc.) restano sulle sezioni come sub-anchor. I deep-link a vecchi hash sono gestiti via alias JS:

- `#definizione` → pagina `tesi` (poi `scrollIntoView` sull'ancora)
- `#timeline` → pagina `dartmouth` (poi `scrollIntoView` sull'ancora)
- hash sconosciuto → fallback `inizio`

## Cosa è cambiato concretamente

### 1. Markup HTML
- **Topnav**: rimossi i 6 link orizzontali; sostituiti con contatore `01 / 08` + pulsante hamburger animato.
- **Menu overlay** (`<nav id="menu-overlay">`): full-screen tipografico, elenco numerato in serif grande con stagger d'entrata.
- **Costellazione**: nuovo `<canvas id="constellation-bg">` fixed dietro a tutto.
- **Progress-rail** (`<aside class="progress-rail">`): indicatore laterale destro con 8 dot e label-on-hover.
- **Live region** (`<div id="page-announce" role="status">`): annunci screen reader al cambio sezione.
- **8 article wrapper**: `<article class="page" id="page-XYZ" data-page="XYZ" data-num="0N">` racchiude ogni gruppo di sezioni esistenti, con due ornamenti SVG agli angoli e un pager prev/next a fondo.
- **Scroll-hint hero rimosso** (la dicitura "scroll" non aveva più senso).
- **Footer spostato dentro `#page-conclusione`** (visibile solo a fine documento, scrollando).

### 2. CSS aggiunto
Tutto inline nel blocco `<style>` esistente, prima della `@media (prefers-reduced-motion: reduce)`. Sezioni nuove:
- Sistema a pagine (`.page`, `.page.active`, keyframe `pageIn`)
- Topnav meta + hamburger animato (3 linee → X)
- Menu overlay (full-screen, blur, stagger)
- Costellazione (`#constellation-bg`, nascosta sulla pagina `inizio` con transizione)
- Ornamenti angolari (`.page-ornament--tl`, `.page-ornament--br`)
- Progress rail (dot + lbl, attivi/hover, nascosto su mobile <860px)
- Pager prev/next (mono + serif, con frecce che traslano al hover)
- Override `prefers-reduced-motion` per le nuove animazioni
- Fallback senza-JS: tutte le pagine visibili (scrolling continuo come prima)

### 3. JavaScript aggiunto
Due nuovi IIFE in coda al blocco `<script>` esistente, dopo `elizaChat`:

#### `constellationBg()`
- Canvas con ~20–64 nodi a drift lentissimo, palette ambra/oro
- Connessioni se distanza < 160px, alpha basso
- Disabilitato con `prefers-reduced-motion` (render statico singolo)
- Sospeso quando `document.hidden`

#### `pageRouter()`
- Lista `PAGES`, etichette `PAGE_LABELS`, alias hash legacy
- `parseTarget(hash)` → `{ page, anchor }` con fallback `inizio`
- `showPage(page, opts)`: attiva la pagina, aggiorna contatore, progress-rail, menu corrente, `<title>`, live region, sposta focus all'`h1/h2`, scroll a 0
- Listener `hashchange`, click delegation su `[data-target]`
- Tastiera: `←`/`→` per prev/next (escluso dentro input/textarea/contenteditable e con menu aperto), `Esc` chiude menu
- **Menu hamburger**: open/close con focus trap (Tab cicla), focus management coerente, click sullo sfondo chiude
- Stato iniziale: `syncFromHash({ focus: false })` su DOM ready
- Aggiunge classe `js-pages-ready` a `<html>` per attivare il CSS condizionale

### 4. CSS rimosso/modificato
- Rimosse le regole obsolete `nav .nav-links`, `nav .nav-links a`, `nav .nav-links a::after` (l'elemento non esiste più)
- Rimossa la regola mobile che metteva il topnav in colonna
- Aggiustato il `padding-top` mobile dell'hero (170px → 130px) ora che il topnav è più compatto

## Decorazioni grafiche discrete (riepilogo)

1. **Costellazione di sfondo** — pattern lentissimo di punti+linee in ambra/oro, opacità 10%, dietro tutto. Nascosta sulla pagina `inizio` per non competere con il neural-canvas dell'hero.
2. **Ornamenti SVG agli angoli** — piccolo motivo "linea + diamante + linea" alto-sinistra e basso-destra di ogni pagina, oro tenue, statici, in stile tipografico.
3. **Indicatore di progresso laterale + pager prev/next** — dot verticali a destra (desktop) con label al hover; coppia "← Precedente / Successiva →" a fine pagina; tasti `←`/`→` per navigazione sequenziale.
4. **Transizioni di sezione** — fade + traslazione di 8px sull'ingresso della nuova pagina (`pageIn` keyframe). Stagger d'entrata sulle voci del menu overlay.

## Vincoli rispettati (da `istruzioni_per_modifiche_grafiche.md`)

- ELIZA endpoint invariato (`https://storiaai-eliza-proxy.storiaai.workers.dev/api/eliza`)
- Fallback locale ELIZA preservato
- Tutti gli ID/classi della chat conservati: `chat-window`, `chat-input`, `chat-send`, `chat-suggestions`, `chat-mode`
- `role="log"`, `aria-live="polite"`, `maxlength="500"` invariati
- Nessun `innerHTML` per testo utente (uso `textContent` / `createTextNode`)
- Nessun `localStorage` né `sessionStorage`
- Link esterni con `target="_blank"` + `rel="noopener noreferrer"`
- `prefers-reduced-motion` rispettato per tutte le nuove animazioni
- Single-file, nessuna build, percorsi relativi, no API key
- Worker `wrangler.toml` non toccato

## File modificati

- `index (4).html` — **unico file modificato** (~85 KB → ~120 KB).
- Nessun file nuovo nella cartella di progetto, eccetto questo `.md`.
- Nessuna modifica a `worker/`, `criticita_index_4.md`, `istruzioni_per_modifiche_grafiche.md`.

## Nota deploy GitHub Pages

Per la pubblicazione il file deve essere copiato/rinominato in `index.html` (cfr. `istruzioni_per_modifiche_grafiche.md` riga 41). La rinomina **non fa parte di questo intervento** e va eseguita al momento del deploy.

```powershell
# Esempio rinomina pre-deploy (non eseguita ora):
Copy-Item "C:\Users\marco\Desktop\storiaAI\index (4).html" "C:\Users\marco\Desktop\storiaAI\index.html"
```

## Verifica end-to-end

### Test rapido (apertura locale)
```powershell
Invoke-Item "C:\Users\marco\Desktop\storiaAI\index (4).html"
```

### Test consigliato (server statico, per `hashchange`)
```powershell
cd "C:\Users\marco\Desktop\storiaAI"
python -m http.server 8000
# poi: http://localhost:8000/index%20(4).html
```

### Checklist comportamentale
- [ ] La pagina si apre su **Inizio** (hero) anche con hash assente.
- [ ] Hamburger apre overlay full-screen con 8 voci numerate; `Esc` lo chiude; focus torna al pulsante.
- [ ] Click su una voce attiva la pagina, URL cambia (es. `#turing`), contatore e progress-rail aggiornati, `<title>` aggiornato.
- [ ] Tasti `←`/`→` cambiano pagina (ma non quando si scrive nella chat ELIZA).
- [ ] Pager prev/next a fondo pagina funzionante.
- [ ] Hash diretti: `#turing`, `#paradigmi`, `#timeline` (alias → `dartmouth` con scroll a timeline), `#nonesistente` (→ `inizio`).
- [ ] ELIZA chat funziona quando attiva la pagina `turing`. Conversazione persiste tornando alla pagina (DOM nascosto, non rimosso). Endpoint LLM se online; fallback locale se offline.
- [ ] Cronologia interattiva (timeline) funziona: scroll interno alla pagina `dartmouth` rivela eventi e fa avanzare la progress line.
- [ ] Mobile (<720px): hamburger orizzontale visibile, overlay full-screen, progress-rail nascosto, pager su due righe.
- [ ] `prefers-reduced-motion` attivo: niente fade-in pagine, costellazione statica, niente typing animato chat.
- [ ] Tab cicla in ordine logico, focus visibile (outline ambra), live region annuncia "Sezione N di 8".
- [ ] Scroll resta **dentro la sezione corrente**: la pagina successiva non appare scrollando.
- [ ] Senza JavaScript: pagine tutte visibili, scrolling continuo (graceful fallback).

## Reversibilità

Per tornare alla versione pre-intervento:
1. Recupera `index (4).html` dalla copia precedente (nessuna versionatura git in questa cartella; conservare backup locale prima delle modifiche).
2. Le modifiche sono **completamente contenute** in `index (4).html`: ripristinare quel singolo file riporta tutto allo stato precedente.

## Aggiustamenti futuri possibili (non implementati ora)

- Shortcut numerici 1–8 per saltare diretto alla pagina N.
- Numero capitolo grande in filigrana sullo sfondo di ogni pagina (effetto rivista — proposto in fase di pianificazione, non scelto).
- Sub-indice contestuale dentro le pagine lunghe (Dartmouth & Cronologia).
- Estrazione di CSS/JS in file separati (richiederebbe build o multi-file deploy su GitHub Pages).
