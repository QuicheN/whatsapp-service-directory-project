// Needs `supabase start`.
import { assertEquals } from "@std/assert";

const url = Deno.env.get("EXPO_PUBLIC_SUPABASE_URL");

Deno.test("health is reachable through the local gateway without signing in", async () => {
  const response = await fetch(`${url}/functions/v1/health`, {
    signal: AbortSignal.timeout(20_000),
  });
  assertEquals(response.status, 200);
  assertEquals(await response.json(), { status: "ok" });
});
