# Astro on Netlify Platform Starter

[Live Demo](https://astro-platform-starter.netlify.app/)

A modern starter based on Astro.js, Tailwind, and [Netlify Core Primitives](https://docs.netlify.com/core/overview/#develop) (Edge Functions, Image CDN, Blob Store).

## Astro Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## Neues Event anlegen

Im Projektordner nach `npm install` ausführen:

```sh
npm run create-event
```

Das Skript fragt nacheinander nach:

1. **Event-Titel / Brautpaar**, z. B. `Anna & Max`.
2. **Variante:** `1` für Hochzeit (Standard, Enter genügt) oder `2` für Neutral.
3. **Datum** ohne Trennzeichen im Format `YYYYMMDD`, z. B. `20260815` für den 15. August 2026.

Das Skript vergibt eine Event-ID, speichert das Event in `src/data/events.json`
und zeigt die Event-URL im Terminal an. QR-Code und QR-Karte landen in `public/qr/`.
Auf Windows muss für die Sicherungskopien auch `N:/Meine Ablage/PC2Handy_Videos/QRCodes`
erreichbar sein.

Für die Vorschau auf dem Handy im selben WLAN `npm run dev -- --host` starten
und die angezeigte Netzwerkadresse mit dem Pfad `/fotos/<Event-ID>` öffnen.
Der QR-Code verweist auf die Live-Website, nicht auf die lokale Vorschau.

## Deploying to Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/netlify-templates/astro-platform-starter)

## Developing Locally

| Prerequisites                                                                |
| :--------------------------------------------------------------------------- |
| [Node.js](https://nodejs.org/) v18.14+.                                      |
| (optional) [nvm](https://github.com/nvm-sh/nvm) for Node version management. |

1. Clone this repository, then run `npm install` in its root directory.

2. For the starter to have full functionality locally (e.g. edge functions, blob store), please ensure you have an up-to-date version of Netlify CLI. Run:

```
npm install netlify-cli@latest -g
```

3. Link your local repository to the deployed Netlify site. This will ensure you're using the same runtime version for both local development and your deployed site.

```
netlify link
```

4. Then, run the Astro.js development server via Netlify CLI:

```
netlify dev
```

If your browser doesn't navigate to the site automatically, visit [localhost:8888](http://localhost:8888).
