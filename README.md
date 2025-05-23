# Claire

A chat-driven Minecraft bot. Python handles messages and decisions; Node's `mineflayer` handles the game, bridged through `javascript` (JSPyBridge).

Started in 2024 as a plain mineflayer script, then grew a command layer, pathfinding, tree felling, multi-bot runs, and finally an LLM that picks commands from chat.

## Current bots

| File | Role |
| --- | --- |
| `clairegeminigemma27b.py` | Claire: Gemma 3 27B chat, block search, mining, movement |
| `judgebot.py` | Judge_MatPat: courtroom persona for a private SMP |
| `clairenewtry.py` | Claire: local Ollama `phi4-mini-reasoning:3.8b`, chat only |

## Archive

`iterations/` holds every version written along the way and `HISTORY.md` lists them in order. They are snapshots kept for reference, not maintained code.

## How it works

- JSPyBridge exposes `mineflayer`, `mineflayer-pathfinder`, and `vec3` to Python.
- `@On(bot, 'chat')` dispatches messages: fixed commands run directly, anything addressed to the bot goes to the model.
- Model calls run in an `AsyncTask` so the event loop keeps handling chat.
- Movement uses `GoalBlock`; `findBlock` scans up to 100 blocks for a named block.

## Commands

| Message | Action |
| --- | --- |
| `hello` | greeting |
| `find block <name>` | report the nearest matching block and its coordinates |
| `mine it` / `bring it` | walk to the last found block and dig it |
| `come to <north/south/east/west/up/down> <n>` | move n blocks in that direction |
| `come to <x> <y> <z>` | pathfind to coordinates |
| `` `coords `` | print the current position |
| `` `shutdown `` | disconnect |

`judgebot.py` supports `come to <x> <y> <z>`, position queries, and `.quitserver`.

## Setup

Node 18+, Python 3.10+.

```
npm install mineflayer mineflayer-pathfinder vec3
pip install javascript google-generativeai ollama
```

Set the server host, port, and version in the `createBot` call. Use `auth: 'offline'` only on servers that allow it.

The Gemini scripts read the key from the environment:

```
setx GOOGLE_API_KEY "..."
```

`GEMINI_API_KEY` does the same for the JavaScript versions in `iterations/`.

## Notes

- Prompts and personas are part of the experiment; the judge script was used on a private SMP.
- No reconnect logic, rate limiting, or command validation beyond `try/except`.
- `clairenewtry.py` expects a local Ollama server with `phi4-mini-reasoning:3.8b` pulled.


