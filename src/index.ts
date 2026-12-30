import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
	const server = new McpServer({
		name: "Blaine Reininger Music Archive",
		version: "1.0.0",
	});

	server.registerTool(
		"add",
		{ inputSchema: z.object({ a: z.number(), b: z.number() }) },
		async ({ a, b }) => ({
			content: [{ type: "text", text: String(a + b) }],
		}),
	);

	server.registerTool(
		"calculate",
		{
			inputSchema: z.object({
				operation: z.enum(["add", "subtract", "multiply", "divide"]),
				a: z.number(),
				b: z.number(),
			}),
		},
		async ({ operation, a, b }) => {
			let result: number;
			switch (operation) {
				case "add":
					result = a + b;
					break;
				case "subtract":
					result = a - b;
					break;
				case "multiply":
					result = a * b;
					break;
				case "divide":
					if (b === 0)
						return {
							content: [
								{
									type: "text",
									text: "Error: Cannot divide by zero",
								},
							],
						};
					result = a / b;
					break;
			}
			return { content: [{ type: "text", text: String(result) }] };
		},
	);

server.registerTool(
  "search_discography",
  {
    description:
      "Search Blaine L. Reininger's complete solo discography, including albums, release years, labels and track listings.",
    inputSchema: z.object({
      query: z.string().optional(),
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

// Extract individual album records from HTML table rows.
const rows = [...html.matchAll(
  /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi
)];

function decodeHtml(value: string): string {
  return value
    .replace(/&nbsp;/gi, " ")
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
}

const albums = rows.map(match => {
  const row = match[1];

  const titleMatch = row.match(
    /<b\b[^>]*>([\s\S]*?)<\/b>/i
  );

  if (!titleMatch) return null;

  const title = decodeHtml(
    titleMatch[1].replace(/<[^>]*>/g, " ")
  );

  const tracklists = [...row.matchAll(
    /<span\b[^>]*class=["'][^"']*tracklist[^"']*["'][^>]*>([\s\S]*?)<\/span>/gi
  )].map(trackMatch =>
    decodeHtml(
      trackMatch[1]
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]*>/g, " ")
    )
    .split(/\s*,\s*/)
    .map(track => track.trim())
    .filter(Boolean)
  );

  const details = decodeHtml(
    row
      .replace(/<span\b[^>]*class=["'][^"']*tracklist[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, " ")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]*>/g, " ")
  );

  return {
    title,
    details,
    tracklists
  };
}).filter((album): album is {
  title: string;
  details: string;
  tracklists: string[][];
} => album !== null);

// Search album titles, release information and track names.
const term = (query || "").trim().toLowerCase();

const results = term
  ? albums.filter(album =>
      `${album.title} ${album.details} ${album.tracklists.flat().join(" ")}`
        .toLowerCase()
        .includes(term)
    )
  : albums;

return {
  content: [{
    type: "text",
    text: results.length
      ? JSON.stringify(results, null, 2).slice(0, 15000)
      : "No matching discography entries found."
  }]
};
 
	return server;
}

const handler = createMcpHandler(createServer);

export default {
	fetch(request: Request, env: Env, ctx: ExecutionContext) {
		return handler(request, env, ctx);
	},
} satisfies ExportedHandler<Env>;
