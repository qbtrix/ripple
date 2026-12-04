---
title: Cards in chat (MCP)
description: Add the Ripple MCP server to Claude Code, Claude Desktop, Cursor or VS Code so your agent answers with a live chart, table or dashboard instead of a wall of text.
order: 6
---

[`@ripple-ui/mcp`](https://www.npmjs.com/package/@ripple-ui/mcp) is an MCP server with one tool, `ripple_render`. Your agent writes a small Ripple spec and the card shows up inline in the chat. Hosts that support [MCP Apps](https://github.com/modelcontextprotocol/ext-apps) draw the card. Hosts that don't yet still get a short text reply, so nothing breaks.

It runs on your machine with `npx`, needs Node 18 or newer, and has no account or sign-in.

## Let your agent set it up

Paste this into Claude Code, Codex, Cursor or any agent that can change its own settings. It adds the server, checks that it works and tells you what it changed. An agent that can't change its settings gives you the steps instead.

```text
Set up the Ripple MCP server for me (npm package @ripple-ui/mcp, docs at https://ripple.pocketpaw.xyz/docs/guides/mcp).

1. Work out which app you are running in.
2. Add a local stdio MCP server named "ripple" that runs: npx -y @ripple-ui/mcp
   - Claude Code: claude mcp add ripple --scope user -- npx -y @ripple-ui/mcp
   - Cursor: add it under "mcpServers" in ~/.cursor/mcp.json
   - Anything else: use that app's MCP config. If you can't change your own settings, give me the exact steps and stop.
3. Check that node --version is 18 or newer.
4. Check it works: list the server's tools and confirm ripple_render is there. If the app needs a restart to load it, tell me.
5. If you are a coding agent, ask me whether to also install the Ripple skill, which writes better specs: npx skills add qbtrix/ripple-iui --skill ripple
6. Finish with what you changed and one thing I could ask to try it.
```

## Set it up yourself

### Claude Code

```bash
claude mcp add ripple -- npx -y @ripple-ui/mcp
```

Add `--scope user` to have it in every project.

### Claude Desktop

Open `claude_desktop_config.json` (Settings → Developer → Edit Config), add this, then restart Claude Desktop:

```json
{
  "mcpServers": {
    "ripple": { "command": "npx", "args": ["-y", "@ripple-ui/mcp"] }
  }
}
```

### Cursor

Add the same block to `.cursor/mcp.json` in your project, or `~/.cursor/mcp.json` for every project.

### VS Code

Add this to `.vscode/mcp.json` in your project, or run **MCP: Add Server**:

```json
{
  "servers": {
    "ripple": { "type": "stdio", "command": "npx", "args": ["-y", "@ripple-ui/mcp"] }
  }
}
```

### Anything else

Any MCP client that runs local servers works: run `npx -y @ripple-ui/mcp` over stdio. Web chat apps that only take a server URL can't run it yet, because Ripple has no hosted endpoint.

## Things to ask

- "Show last quarter's revenue by month as a chart."
- "Compare these three plans in a table: price, seats, storage."
- "Split a $184 dinner bill four ways, with one person skipping drinks."
- "Plan a three-day Tokyo trip as an itinerary."
- "Turn this CSV into a small dashboard with the totals on top."
- "Draw how a request moves from the browser to the database."

## Good to know

- **It only draws.** The tool takes a spec and returns a card. It reads no files, calls no APIs and keeps nothing between chats.
- **One network call.** The card page loads `@ripple-ui/embed` from jsDelivr at a pinned version. Set `RIPPLE_EMBED_URL` to load a self-hosted copy instead; on another origin, the host's CSP may block it.
- **Better specs.** For widget names and props the agent can read the [widget reference](/docs/widgets). Coding agents do better still with the [Ripple skill](/docs/guides/coding-agents).
