# 📈 Mesa de bots

🇪🇸 [Versión en español](README.md)

[![Tests](https://github.com/Lordgaspy/mesa-de-bots/actions/workflows/pruebas.yml/badge.svg)](https://github.com/Lordgaspy/mesa-de-bots/actions/workflows/pruebas.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-no%20frameworks-f7df1e?logo=javascript&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-0.147-black?logo=threedotjs)
![Tests](https://img.shields.io/badge/tests-engine%20113%20·%20browser%2030-brightgreen)
[![MIT License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**A trading-firm management game** for the browser, a mix of _tycoon_, _idle_ and _clicker_: you start with
€1,000 of play money and an old computer in your bedroom, and end up running a financial tower. Isometric
3D scenes with pixel-art characters, built in plain JavaScript with no frameworks.

![A day at the office in fast motion: the team works while the clock runs](media/juego.gif)

### ▶ [Play it in the browser](https://lordgaspy.github.io/mesa-de-bots/) · or [download it](../../releases/latest) and open it, nothing to install

Works on desktop and mobile, offline, and saves your game in the browser or to a file. The game is in
Spanish. All money is fictional and prices are simulated: this is not an investment tool.

---

## About the project

I'm a **first-year student of Multiplatform Application Development (DAM)** in Spain and this is **my second
game**, after [Vortex Arena](https://github.com/Lordgaspy/vortex-arena), a spinning-top battle game in Java 21.
Mesa de bots ("bot
desk") started from a video of a 3D office full of trading bots: I wanted to know whether it could become a
game that hooks you and, at the same time, shows how bot trading really works.

The idea behind it is that **making money isn't enough**. Every client tolerates a different loss, every
trade has a cost, and you always see how you would have done if you had simply bought and held. It started
as a one-room prototype and grew into five stages with stories, a rival and a workshop to invent your own
bots, with **a pure, tested engine, over 100 automated tests and continuous integration**. The
[project history](docs/HISTORIA.md) (in Spanish) covers each stage, the bugs I found and how I fixed them.

## What's in the game

|                               |                                                                                                                                                                             |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🏢 **Five stages**            | Bedroom, garage, office, corporate floor and tower. Each has its own 3D scene, rules and goals to reach the next one.                                                       |
| 🤝 **Clients with character** | Each client brings money, a loss they tolerate and a return they expect. Do it badly and they lose trust and leave. On the corporate floor, funds arrive with contracts.    |
| 👥 **A team with a story**    | Nine people, each with their own way of trading, their fatigue and a relationship with you that changes with how you treat them.                                            |
| 🧪 **Bot workshop**           | Write a buy-and-sell rule and test it on 20 days of known prices and 10 it has never seen. Almost none works on both: it's the same trap (overfitting) real bots fall into. |
| 🦈 **A rival**                | Nimbia grows when you slack, steals your clients and may end up for sale. Or want to buy you.                                                                               |
| 📜 **Decisions come back**    | Dilemmas with consequences: promise the inspector a job and he'll come to collect. Four endings depending on your company style and what you did along the way.             |
| 👀 **Watch mode**             | The company runs on its own in fast motion and stops when there's a dilemma for you to decide. It never buys or hires for you.                                              |
| 🧭 **First-day guide**        | In the garage, four steps walk you through it: serve your first client, assign them, work and close the day.                                                                |
| 📱 **Mobile and offline**     | Adapts to phone screens and works without internet. It can be downloaded and opened with a double click, nothing to install.                                                |
| 💾 **Your save is yours**     | Saved automatically in the browser, and you can export it to a file to continue on another device. A damaged or tampered save is set aside and doesn't break the game.      |

## How it plays

|                                                           |                                                           |
| --------------------------------------------------------- | --------------------------------------------------------- |
| ![Start screen](media/01-inicio.jpg)                      | ![Bedroom](media/02-habitacion.jpg)                       |
| **Start**: new game, continue or load your save           | **Bedroom**: trade your money, study and program your bot |
| ![Garage with the guide](media/03-garaje-guia.jpg)        | ![Office](media/04-oficina.jpg)                           |
| **Garage**: the first-day guide walks you through         | **Office**: assign clients to your team and your bots     |
| ![Corporate floor](media/05-planta.jpg)                   | ![Tower](media/06-torre.jpg)                              |
| **Floor**: funds with contracts and managers who decide   | **Tower**: split the budget across six floors             |
| ![Bot workshop](media/07-taller.jpg)                      | ![Control](media/08-control.jpg)                          |
| **Workshop**: invent a bot and test it before trusting it | **Control**: audits, charts and risk                      |

![The game on mobile](media/movil.jpg)

**On mobile**: a new client in the garage, the office accounts and the tower.

| Stage                                | What you do                                             | To move on                                          |
| ------------------------------------ | ------------------------------------------------------- | --------------------------------------------------- |
| [1. Bedroom](juego/Fase1/habitacion) | Trade your own money, study and program your first bot  | 100 reputation                                      |
| [2. Garage](juego/Fase2/garaje)      | Split clients between you, your team and the bots       | 3 happy clients and €420 in cash                    |
| [3. Office](juego/Fase3/oficina)     | Hire specialists and prepare for audits                 | 2 clean audits, 65 reputation and €9,000            |
| [4. Floor](juego/Fase4/planta)       | Sign contracts with funds and appoint managers          | 2 funds in profit and €75,000 for the building      |
| [5. Tower](juego/Fase5/torre)        | Split the budget across six floors and survive a crisis | €20M managed, 80 reputation and one crisis survived |

## How to run it

**Nothing to install:** download the zip from the [latest release](../../releases/latest), unzip it and open
`index.html` in Chrome, Edge or Brave.

**From source**, with Node 20 or Java 21:

```bash
git clone https://github.com/Lordgaspy/mesa-de-bots.git
cd mesa-de-bots
npm run jugar            # local server: http://localhost:8000 (or: jwebserver -p 8000, with Java 21)
npm install              # only for tests and tools
npm run comprueba        # formatting, ESLint and the 113 engine and security tests
npm run test:navegador   # 30 tests in Chrome, mobile and desktop
npm run equilibrio       # how long each stage lasts and how it ends, with simulated players
npm run empaqueta        # puts only what's needed to play in dist/
```

## Technology

- Modern **JavaScript** with no frameworks or bundler: classic scripts loaded in order, which also work when
  opened as a file, with no server.
- **Three.js 0.147** for the 3D scenes: orthographic isometric camera, contact shadows and custom color
  grading. Characters are pixel art drawn on a `canvas`.
- **Web Audio** for music and sound effects, generated in code.
- Pixelify Sans and Nunito fonts (OFL) hosted in the game: **the page requests nothing from other domains**.
- **Node** only for tests (`node --test`), **Playwright** to play through the game in Chrome, and
  **ESLint** and **Prettier** for style.
- **GitHub Actions** runs formatting, ESLint, a dependency audit and every test on each push, and builds the
  downloadable release when a tag is pushed. **Dependabot** keeps dependencies up to date.

### Architecture

```mermaid
flowchart LR
  portada[portada.js<br/>one stage at a time] --> fase[FaseN/index.html]
  fase --> juego[juego.js<br/>loop and menu]
  juego --> pantallas[pantalla-*.js<br/>one per tab]
  juego --> escena[escena.js + sala.js<br/>Three.js]
  juego -->|action| motor[motor.js<br/>Motor.aplica]
  motor -->|new state + events| juego
  motor --> mercado[mercado.js<br/>simulated prices]
  motor --> historias[historias.js<br/>arcs, rival, endings]
  motor --> taller[taller.js<br/>player rules]
  automatico[automatico.js<br/>watch mode] -->|proposes actions| juego
  juego --> guardado[guardado.js<br/>validated JSON]
```

Dependencies go one way: the screen asks for actions and the engine returns a new state. The engine doesn't
know a screen exists, so it can be tested and simulated without a browser.

| Technique                        | Where                                       | Why                                                                           |
| -------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------- |
| **Pure reducer**                 | `Motor.aplica`, `Habitacion.aplica`         | State + action → new state, never touching the input. Easy to test and replay |
| **Seeded randomness**            | `mulberry32` in the engine                  | Same seed and same actions give the same game: deterministic tests            |
| **Validation at the boundary**   | `REVISA`, `Motor.valida`, `Guardado.encaja` | Every action and every saved game is checked before it gets in                |
| **Market behind an interface**   | `mercado.js`: `crea()` and `avanza()`       | A simulator today; another price source tomorrow without touching the engine  |
| **Data over code**               | `datos.js`, `historias.js`, workshop rules  | A new client, dilemma or ending is just data                                  |
| **Explicit module dependencies** | `pantalla-*.js` receive `J`                 | Each tab sees only what it needs and can change only what it's allowed to     |
| **One scene in memory**          | `portada.js`                                | Switching stages unloads the previous one: phones don't run out of memory     |

## AI and algorithms (AI course)

From September to November 2026 I took the course **IFCT155PO, _Introduction to Artificial Intelligence
and Algorithms_** (180 h). In Mesa de bots I applied it to what a trading bot does and to how you check
whether it really works.

| Course topic                  | Where in the code                                                                         | What it does                                                                                                                                                       |
| ----------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Agents**                    | [`automatico.js`](juego/Comun/js/empresa/automatico.js)                                   | Watch mode is an agent: it reads the state, decides and proposes actions without changing anything itself. It knows when to stop and let you decide.               |
| **Rules**                     | [`taller.js`](juego/Comun/js/empresa/taller.js)                                           | A workshop bot is a declarative rule (_if it fell more than X % in an hour, buy; sell at +Y % or −Z %_), stored as data and interpreted, not code.                 |
| **Algorithms and evaluation** | `Taller.prueba`                                                                           | Each rule is tested on 20 known days and 10 new ones and compared with doing nothing. It teaches **overfitting**: what wins on the past rarely wins on the unseen. |
| **Strategies**                | [`motor.js`](juego/Comun/js/empresa/motor.js)                                             | Bots follow trend and mean-reversion strategies. Each team member's hit rate depends on their talent, training and fatigue: exhausted, they guess at random.       |
| **Simulation**                | [`pruebas/jugador.js`](pruebas/jugador.js), [`equilibrio.js`](herramientas/equilibrio.js) | Three simulated players (careful, reckless and idle) play thousands of seeded days to measure stage length and who wins, before any number changes.                |
| **Numerical methods**         | [`mercado.js`](juego/Comun/js/empresa/mercado.js)                                         | Prices follow a random walk with drift, volatility and news that move them, reproducible from their seed.                                                          |

## Quality and security

- **113 engine tests** with `node --test` and **30 tests in a real browser** (Chrome with Playwright) that play
  through all five stages on mobile and desktop, save and load games, and run the downloaded package as a
  file. **They fail on a single console error.**
- **Fuzz tests**: 3,000 absurd actions per stage against the engine. They found bugs I'd never have looked for.
- Every action and saved game is validated, player-written names are sanitized, every page has a CSP with no
  inline code and the local server can't leave the game folder. Details in [docs/SEGURIDAD.md](docs/SEGURIDAD.md).

## How I built it

This project is the result of working side by side with Claude (Anthropic's AI) in a pair-programming and
code-review workflow. I led the idea, the game design, the decisions and the testing of each stage on desktop
and on my phone, relying on Claude to write and review code, refactor and polish the architecture. Every
change went in its own branch, with its tests, and was only merged when everything was green.

## License

[MIT](LICENSE) © 2026 Lordgaspy. Educational, non-profit project. Three.js (MIT) and the Pixelify Sans and
Nunito fonts (OFL) keep their own licenses.
