/** Lets the app confirm it can reach the backend. Returns nothing about the project. */
export function handler(request: Request): Response {
  if (request.method !== "GET") {
    return Response.json({ error: "Method not allowed" }, {
      status: 405,
      headers: { Allow: "GET" },
    });
  }
  return Response.json({ status: "ok" });
}

if (import.meta.main) Deno.serve(handler);
