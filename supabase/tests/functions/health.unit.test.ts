import { assertEquals } from "@std/assert";
import { handler } from "../../functions/health/index.ts";

Deno.test("health answers ok", async () => {
  const response = handler(new Request("http://localhost/health"));
  assertEquals(response.status, 200);
  assertEquals(await response.json(), { status: "ok" });
});

Deno.test("health rejects other methods", async () => {
  const response = handler(new Request("http://localhost/health", { method: "POST" }));
  assertEquals(response.status, 405);
  await response.body?.cancel();
});
