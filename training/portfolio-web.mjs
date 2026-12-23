import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { root } from "./portfolio.mjs";

// Only these two generated pages are available, never the ballot directory.
const pages = new Map([
  ["/", "prompt.html"],
  ["/cham", "fieldwork.html"],
]);
const port = Number(process.env.PORTFOLIO_PORT || 43815);
createServer(async (req, res) => {
  const page = pages.get(req.url);
  if (!page || req.headers.host !== "127.0.0.1:" + port || req.method !== "GET")
    return res.writeHead(404).end();
  try {
    const html = await readFile(new URL(page, root));
    res
      .writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
      })
      .end(html);
  } catch {
    res.writeHead(503).end("Run portfolio training first");
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Forma Portfolio http://127.0.0.1:" + port),
);
