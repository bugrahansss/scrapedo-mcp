# Scrape.do MCP Server

Give any AI agent the ability to read the live web — through [Scrape.do](https://dashboard.scrape.do/sign-up?utm_source=smithery&utm_medium=mcp)'s rotating proxies, anti-bot bypass, and JavaScript rendering. Pages that a normal fetch gets blocked on (Cloudflare, DataDome, geo-restrictions, JS-rendered SPAs) come back as clean, LLM-ready Markdown.

## Tool

**`scrape`** — fetch the contents of a URL.

| Parameter | Type | Default | Description |
|---|---|---|---|
| `url` | string | — | The full URL to scrape (required) |
| `output` | `markdown` \| `raw` | `markdown` | `markdown` = clean text for LLMs; `raw` = full HTML |
| `render` | boolean | `false` | Set `true` for JavaScript-heavy / dynamic pages |
| `residential` | boolean | `false` | Use residential & mobile proxies for hard targets |
| `geoCode` | string | `us` | Two-letter proxy country code, e.g. `us`, `uk`, `de` |

## Getting a token

This server uses **your own** Scrape.do API token. If you don't have one yet, you can [create a free account and get 1,000 credits](https://dashboard.scrape.do/sign-up?utm_source=smithery&utm_medium=mcp) — no card required. Paste the token into the configuration field when you install the server.

## Install

Once published, install in one click from the [Smithery](https://smithery.ai) page, or via the CLI:

```bash
npx @smithery/cli install @scrapedo/scrapedo-mcp --client claude
```

You'll be prompted for your Scrape.do token during setup.

## Local development

```bash
npm install
npm run dev      # runs the server locally with the MCP playground
npm run build    # builds for deployment
```

`npm run dev` opens an interactive playground where you can call the `scrape` tool with a test token before shipping.

## Deploy to Smithery

1. Push this repository to GitHub.
2. Go to [smithery.ai/new](https://smithery.ai/new) and connect the repo.
3. Open the **Deployments** tab on your server page and deploy.

Smithery builds and hosts the server, scans it for tools, and renders the configuration UI from the `configSchema` in `src/index.ts`.

## License

MIT — see [LICENSE](./LICENSE).
