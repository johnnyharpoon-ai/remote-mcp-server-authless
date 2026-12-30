import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp";
import { z } from "zod";

const server = new McpServer({
  name: "Blaine Reininger Music Archive",
  version: "1.0.0",
});

server.registerTool(
  "search_discography",
  {
    description:
      "Search Blaine L. Reininger's solo discography by album title, year, label, or track name.",
    inputSchema: z.object({
      query: z.string().describe("What to search for"),
    }),
  },
  async ({ query }) => {
    try {
      const response = await fetch(
        "https://mundoblaineo.org/reininger.html"
      );

      if (!response.ok) {
        throw new Error(`Website returned ${response.status}`);
      }

      const html = await response.text();

      const rows = [...html.matchAll(
        /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi
      )];

      function clean(value: string): string {
        return value
          .replace(/<br\s*\/?>/gi, "\n")
          .replace(/<[^>]*>/g, " ")
          .replace(/&nbsp;/gi, " ")
          .replace(/&amp;/gi, "&")
          .replace(/&quot;/gi, '"')
          .replace(/&#39;/gi, "'")
          .replace(/&lt;/gi, "<")
          .replace(/&gt;/gi, ">")
          .replace(/\s+/g, " ")
          .trim();
      }

      const results: string[] = [];

      for (const match of rows) {
        const row = match[1];
        const titleMatch = row.match(
          /<b\b[^>]*>([\s\S]*?)<\/b>/i
        );

        if (!titleMatch) continue;

        const title = clean(titleMatch[1]);
        const details = clean(
          row.replace(
            /<span\b[^>]*class=["'][^"']*tracklist[^"']*["'][^>]*>[\s\S]*?<\/span>/gi,
            " "
          )
        );

        const trackMatches = [
          ...row.matchAll(
            /<span\b[^>]*class=["'][^"']*tracklist[^"']*["'][^>]*>([\s\S]*?)<\/span>/gi
          ),
        ];

        const tracks = trackMatches
          .map(item => clean(item[1]))
          .join(" ");

        const entry = `${title}\n${details}\nTracks: ${tracks}`;

        if (
          entry.toLowerCase().includes(query.toLowerCase())
        ) {
          results.push(entry);
        }
      }

      return {
        content: [{
          type: "text",
          text: results.length
            ? results.join("\n\n").slice(0, 15000)
            : "No matching discography entries found.",
        }],
      };
    } catch (error) {
      return {
        content: [{
          type: "text",
          text: `Search failed: ${String(error)}`,
        }],
        isError: true,
      };
    }
  }
);
server.registerTool(
  "search_tuxedomoon_discography",
  {
    description:
      "Search the complete Tuxedomoon discography by album title, year, label, or track name.",
    inputSchema: z.object({
      query: z.string().describe("What to search for"),
    }),
  },
  async ({ query }) => {
    try {
      const response = await fetch(
        "https://mundoblaineo.org/tuxedomoon.html"
      );

      if (!response.ok) {
        throw new Error(`Website returned ${response.status}`);
      }

      const html = await response.text();

      const rows = [...html.matchAll(
        /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi
      )];

      function clean(value: string): string {
        return value
          .replace(/<br\s*\/?>/gi, "\n")
          .replace(/<[^>]*>/g, " ")
          .replace(/&nbsp;/gi, " ")
          .replace(/&amp;/gi, "&")
          .replace(/&quot;/gi, '"')
          .replace(/&#39;/gi, "'")
          .replace(/&lt;/gi, "<")
          .replace(/&gt;/gi, ">")
          .replace(/\s+/g, " ")
          .trim();
      }

      const results: string[] = [];

      for (const match of rows) {
        const row = match[1];
        const titleMatch = row.match(
          /<b\b[^>]*>([\s\S]*?)<\/b>/i
        );

        if (!titleMatch) continue;

        const title = clean(titleMatch[1]);
        const details = clean(
          row.replace(
            /<span\b[^>]*class=["'][^"']*tracklist[^"']*["'][^>]*>[\s\S]*?<\/span>/gi,
            " "
          )
        );

        const trackMatches = [
          ...row.matchAll(
            /<span\b[^>]*class=["'][^"']*tracklist[^"']*["'][^>]*>([\s\S]*?)<\/span>/gi
          ),
        ];

        const tracks = trackMatches
          .map(item => clean(item[1]))
          .join(" ");

        const entry = `${title}\n${details}\nTracks: ${tracks}`;

        if (
          entry.toLowerCase().includes(query.toLowerCase())
        ) {
          results.push(entry);
        }
      }

      return {
        content: [{
          type: "text",
          text: results.length
            ? results.join("\n\n").slice(0, 15000)
            : "No matching Tuxedomoon entries found.",
        }],
      };
    } catch (error) {
      return {
        content: [{
          type: "text",
          text: `Tuxedomoon search failed: ${String(error)}`,
        }],
        isError: true,
      };
    }
  }
);

export default {
  fetch(request, env, ctx) {
    return createMcpHandler(() => server)(request, env, ctx);
  },
};
