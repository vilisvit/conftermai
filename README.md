# ConfTermAI

An SSH terminal for network devices with an AI assistant that can see what you see.

Many networks mix devices from different vendors, each with its own CLI. When something breaks, you end up copying configs and terminal output into a chat window, explaining the topology, and copying the answer back. ConfTermAI puts the terminal and the assistant in one window. The assistant pulls the configuration and terminal history from your devices itself, so its answers use your real interface names and addresses. When it suggests a fix, you decide what gets sent.

![Context workspace: device list, SSH terminal, suggested command sets and the assistant chat](docs/images/context-workspace.png)

## How it works

Each task gets its own **context**: the devices involved, their terminal sessions and the conversation with the assistant. Contexts are saved locally, so you can come back to a half-finished job days later.

![Main menu with saved contexts and their AI-written summaries](docs/images/main-menu.png)

When the assistant suggests a change, it shows up as a set of commands for one device. You read it, then accept it or ignore it.

<img src="docs/images/solution-tab.png" width="600" alt="Command sets proposed for two Cisco devices, each with its own Accept button">

The assistant works with OpenAI and Google Gemini models, using your own API key.

## Download

Builds for Windows (installer or portable `.exe`) and Linux (AppImage) are on the [Releases](https://github.com/vilisvit/conftermai/releases) page. There is no prebuilt macOS version yet. Build it from source with `npm run dist:mac` (😆).

## Building from source

Requires Node.js and npm.

```bash
npm install
npm run dev
```

To build an installer, run `npm run dist:linux`, `npm run dist:win` or `npm run dist:mac`.

Built with Electron, React, TypeScript and LangChain.

## Background

ConfTermAI started as my bachelor's thesis at the Technical University of Košice (2026) and is still a prototype. The supported models (three from OpenAI and Google) and device vendors (Cisco, Juniper, MikroTik) are a fixed list in the code, and adding a new one means changing the source.

## License

MIT. You can use and modify the code freely as long as you keep the copyright notice from [LICENSE](LICENSE).
