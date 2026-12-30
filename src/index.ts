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
server.registerTool(
  "search_biography",
  {
    description:
      "Search Blaine L. Reininger's biography and CV, including musical career, Tuxedomoon, solo work, collaborations, film and theatre credits.",
    inputSchema: z.object({
      query: z.string().describe("What to search for"),
    }),
  },
  async ({ query }) => {
    try {
      const response = await fetch(
        "https://mundoblaineo.org/cv/BLAINE%20CV.htm"
      );

      if (!response.ok) {
        throw new Error(`Website returned ${response.status}`);
      }

      const html = await response.text();

const text = html
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<head[\s\S]*?<\/head>/gi, " ")
  .replace(/<br\s*\/?>/gi, " ")
  .replace(/<\/(p|div|tr|td|li|h[1-6])>/gi, " ")
  .replace(/<[^>]*>/g, " ")
  .replace(/&nbsp;|&#160;/gi, " ")
  .replace(/&amp;/gi, "&")
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'")
  .replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">")
  .replace(/&#(\d+);/g, (_, n) =>
    String.fromCharCode(Number(n))
  )
  .replace(/&#x([0-9a-f]+);/gi, (_, n) =>
    String.fromCharCode(parseInt(n, 16))
  )
  .replace(/\s+/g, " ")
  .trim();

const searchable = text.toLowerCase();
const term = query.trim().toLowerCase();
const results: string[] = [];

if (term) {
  let position = 0;

  while (position < searchable.length) {
    const index = searchable.indexOf(term, position);

    if (index === -1) break;

    const start = Math.max(0, index - 1000);
    const end = Math.min(text.length, index + 2500);

    results.push(text.slice(start, end));

    position = index + term.length;

    if (results.length >= 20) break;
  }
} else {
  results.push(text.slice(0, 15000));
}

      return {
        content: [{
          type: "text",
          text: results.length
            ? results.join("\n").slice(0, 15000)
            : "No matching biography or CV entries found.",
        }],
      };
    } catch (error) {
      return {
        content: [{
          type: "text",
          text: `Biography search failed: ${String(error)}`,
        }],
        isError: true,
      };
    }
  }
);
server.registerTool(
  "search_reviews",
  {
    description:
      "Search album cards on Mundoblaineo.org for album information, reviews, publications and review links.",
    inputSchema: z.object({
      query: z.string().describe("Album, publication or review topic to search for"),
    }),
  },
  async ({ query }) => {
    try {
      const response = await fetch(
        "https://mundoblaineo.org/index.html"
      );

      if (!response.ok) {
        throw new Error(`Website returned ${response.status}`);
      }

      const html = await response.text();

      const cards = [
        ...html.matchAll(
          /<(?:div|blockquote)\b[^>]*class=["'][^"']*mb-review-card[^"']*["'][^>]*>([\s\S]*?)<\/(?:div|blockquote)>/gi
        ),
      ];

      const results: string[] = [];
      const term = query.trim().toLowerCase();

      for (const match of cards) {
        const card = match[1];

        const titleMatch = card.match(
          /<h4[^>]*>[\s\S]*?<a\b[^>]*>([\s\S]*?)<\/a>/i
        );

        const title = titleMatch
          ? titleMatch[1].replace(/<[^>]*>/g, "").trim()
          : "Untitled card";

        const paragraphs = [
          ...card.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi),
        ].map(item =>
          item[1].replace(/<[^>]*>/g, "").trim()
        );
const links = [
  ...card.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi),
].map(item => {
  const label = item[2].replace(/<[^>]*>/g, "").trim();
  const url = item[1].replace(/\s+/g, "").replace(/&amp;/g, "&");
  return `${label}: ${url}`;
});
 

        const entry = [
          `Title: ${title}`,
          ...paragraphs,
          ...links,
        ].join("\n");

       const searchable = entry.toLowerCase();
const words = term.split(/\s+/).filter(Boolean);

if (words.every(word => searchable.includes(word))) {
          results.push(entry);
        }
      }

      return {
        content: [{
          type: "text",
          text: results.length
            ? results.join("\n\n").slice(0, 15000)
            : "No matching album reviews found.",
        }],
      };
    } catch (error) {
      return {
        content: [{
          type: "text",
          text: `Review search failed: ${String(error)}`,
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
