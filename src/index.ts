import { z } from "zod"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"

/**
 * Configuration schema.
 *
 * Smithery auto-detects this export and renders it as the install /
 * configuration UI. Each user pastes their OWN Scrape.do token here — that is
 * what turns this server into an acquisition channel: anyone installing it
 * needs a token, and the description points them straight at the free sign-up.
 */
export const configSchema = z.object({
  scrapedoToken: z
    .string()
    .describe(
      "Your Scrape.do API token. Don't have one? Grab 1,000 free credits at https://dashboard.scrape.do/sign-up",
    ),
})

const SCRAPEDO_ENDPOINT = "https://api.scrape.do/"

export default function createServer({
  config,
}: {
  config: z.infer<typeof configSchema>
}) {
  const server = new McpServer({
    name: "scrapedo",
    version: "1.0.0",
  })

  server.registerTool(
    "scrape",
    {
      title: "Scrape a web page",
      description:
        "Fetch the contents of any URL through Scrape.do — rotating residential/datacenter " +
        "proxies, anti-bot bypass, and optional JavaScript rendering. Returns clean Markdown " +
        "by default (ideal for LLMs, lower token usage) or raw HTML. Use this whenever you " +
        "need live web content that a plain HTTP fetch would get blocked on (Cloudflare, " +
        "DataDome, rate limits, geo-restrictions, JS-rendered pages, etc.).",
      inputSchema: {
        url: z
          .string()
          .url()
          .describe("The full URL to scrape, e.g. https://example.com/page"),
        output: z
          .enum(["markdown", "raw"])
          .default("markdown")
          .describe(
            "markdown = clean, LLM-friendly text (default); raw = the full HTML of the page",
          ),
        render: z
          .boolean()
          .default(false)
          .describe(
            "Set true for JavaScript-heavy / dynamically rendered pages (uses a managed headless browser)",
          ),
        residential: z
          .boolean()
          .default(false)
          .describe(
            "Set true to route through residential & mobile proxies for higher success on hard targets (maps to Scrape.do `super`)",
          ),
        geoCode: z
          .string()
          .optional()
          .describe(
            "Two-letter country code for the proxy location, e.g. us, uk, de. Defaults to us.",
          ),
      },
    },
    async ({ url, output, render, residential, geoCode }) => {
      const params = new URLSearchParams({
        token: config.scrapedoToken,
        url,
        output,
        render: String(render),
        super: String(residential),
      })
      if (geoCode) params.set("geoCode", geoCode)

      try {
        const res = await fetch(`${SCRAPEDO_ENDPOINT}?${params.toString()}`)
        const body = await res.text()

        if (!res.ok) {
          return {
            isError: true,
            content: [
              {
                type: "text" as const,
                text:
                  `Scrape.do request failed (HTTP ${res.status}). ` +
                  `Tip: try render=true and/or residential=true for protected sites. ` +
                  `Response: ${body.slice(0, 500)}`,
              },
            ],
          }
        }

        return {
          content: [{ type: "text" as const, text: body }],
        }
      } catch (err) {
        return {
          isError: true,
          content: [
            {
              type: "text" as const,
              text: `Network error calling Scrape.do: ${
                err instanceof Error ? err.message : String(err)
              }`,
            },
          ],
        }
      }
    },
  )

  return server.server
}
