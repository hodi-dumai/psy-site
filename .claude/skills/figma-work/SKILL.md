---
name: figma-work
description: Use before any Figma read or edit task. Prefer figma-console-mcp (local, no limits); if it is unavailable, ask the user how to proceed.
---

# Working with Figma

## 1. figma-console-mcp first
Preferred path: the local `figma-console-mcp@latest` (southleft/figma-console-mcp). It works through a plugin in Figma Desktop and the Plugin API, with no call limits. It offers `figma_execute` (arbitrary Plugin API code) and variable tools.

Check that it is available:
- Tools named `figma-console` / `figma_*` exist. If not, but the work runs on the user's Mac (Remote Control), check `claude mcp list`.
- Call `figma_get_status` with `probe: true`. You need status connected and the plugin attached.

How it works (to explain to the user):
- `claude mcp add` only writes config. It is a stdio server: the Claude Code session starts it and stops it when the session closes. There is no separate start command.
- While the session is open the server listens on WebSocket 127.0.0.1:9223–9232. The plugin in Figma scans those ports. If the plugin says "Looking for…", no session is running: open one and press Try again.
- Only one local session with figma-console should run at a time, otherwise the plugin may attach to the wrong one.
- Plugin files (`~/.figma-console-mcp/plugin/manifest.json`) appear after the first server start. Import: Plugins → Development → Import plugin from manifest (⌘⇧G for the hidden folder).
- The token is passed only via `-e FIGMA_ACCESS_TOKEN=figd_…` in `claude mcp add`; the server does not read `.env`. `.env` must be in `.gitignore`.

Install:
1. Node 18+ and Figma Desktop.
2. A Figma personal access token (Settings → Security), read-only.
3. `claude mcp add figma-console -s user -e FIGMA_ACCESS_TOKEN=figd_… -- npx -y figma-console-mcp@latest`
4. Start a `claude` session, import the plugin, open the file, run the plugin.

## 2. If figma-console is unavailable
Do not start silently. Ask the user what to do:
- Install figma-console-mcp (steps above, about 10 minutes). Recommended.
- Use the official Figma MCP. On the free Starter plan it allows about 20 calls per month. If the remaining quota can be read, say so; if not, just warn about the limit without a number.

The Figma REST API with a token from `.env` is almost unusable on the Starter plan: after a few requests the token is blocked for ~5 days (`Retry-After`). Never use it in scripts.

## 3. Editing rules
- In this repo Figma is read-only. Never change anything in Figma.
- Before editing, read the file and do not touch other people's edits. If something looks changed by the user, ask.
- If the user says "stop", stop immediately and roll back only your own changes.
- After edits, verify with a screenshot. Rollback is available via File → Show version history.

## 4. figma-console pitfalls
- `figma_execute` cannot return a `Symbol` (`figma.mixed`); use `figma.getNodeByIdAsync`, not `getNodeById` (documentAccess: dynamic-page).
- Image export: `figma_export_assets` (toolset `assets`, enable it with `figma_enable_toolsets`); nested instance ids look like `I14:41;27:268`.
- Figma layer and page names in this file are Russian (for example "Главная — Desktop 1440", "Компоненты"). Use them verbatim when searching.
