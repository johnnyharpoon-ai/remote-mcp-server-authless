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

      const text = html
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/(p|div|tr|li|h[1-6])>/gi, "\n")
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/[ \t]+/g, " ")
        .replace(/\n\s*\n/g, "\n")
        .trim();

  
const normalizedText = text.replace(/\s+/g, " ").trim();

const results: string[] = [];

if (query) {
  const searchable = normalizedText.toLowerCase();
  const term = query.toLowerCase();
  let position = 0;

  while (position < searchable.length) {
    const index = searchable.indexOf(term, position);

    if (index === -1) break;

    const start = Math.max(0, index - 500);
    const end = Math.min(normalizedText.length, index + 1500);

    results.push(normalizedText.slice(start, end));

    position = index + term.length;

    if (results.length >= 10) break;
  }
} else {
  results.push(normalizedText.slice(0, 15000));
}


      return {
        content: [{
          type: "text",
          text: results.length
            ? results.join("\n").slice(0, 15000)
            : "No matching discography entries found.",
        }],
      };
    } catch (error) {
      return {
        content: [{
          type: "text",
          text: `Discography search failed: ${String(error)}`,
        }],
        isError: true,
      };
    }
  }
);

	return server;
}

const handler = createMcpHandler(createServer);

export default {
	fetch(request: Request, env: Env, ctx: ExecutionContext) {
		return handler(request, env, ctx);
	},
} satisfies ExportedHandler<Env>;
