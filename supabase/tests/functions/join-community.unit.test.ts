import { assertEquals } from "@std/assert";
import {
  joinCommunity,
  type JoinOutcome,
  normalizeCode,
} from "../../functions/join-community/handler.ts";

Deno.test("codes are normalized the way people type them", () => {
  for (const typed of ["MAPLE-42", " maple-42 ", "Maple - 42", "maple\u201342", "maple\u201442"]) {
    assertEquals(normalizeCode(typed), "MAPLE-42");
  }
});

Deno.test("missing, empty, non-text and oversized codes are rejected", () => {
  for (const bad of [undefined, null, "", "   ", 42, {}, "x".repeat(101)]) {
    assertEquals(normalizeCode(bad), null);
  }
});

const post = (body: string) => new Request("http://localhost", { method: "POST", body });
const never = () => Promise.reject(new Error("should not be called"));

Deno.test("a bad request never reaches the database", async () => {
  const notJson = await joinCommunity(post("not json"), never);
  assertEquals([notJson.status, await notJson.json()], [400, { error: "missing_code" }]);
  const wrongMethod = await joinCommunity(new Request("http://localhost"), never);
  assertEquals([wrongMethod.status, await wrongMethod.json()], [405, {
    error: "method_not_allowed",
  }]);
});

Deno.test("joining returns the community and role", async () => {
  const community = { id: "1", name: "Maple Hollow" };
  let received = "";
  const response = await joinCommunity(post('{"code":"maple-42"}'), (code) => {
    received = code;
    return Promise.resolve({ result: "joined", community, role: "member" });
  });
  assertEquals(received, "MAPLE-42");
  assertEquals([response.status, await response.json()], [200, { community, role: "member" }]);
});

const failures: [Exclude<JoinOutcome["result"], "joined">, number][] = [
  ["invalid_code", 422],
  ["too_many_attempts", 429],
  ["other_community", 409],
  ["unknown_user", 401],
];
for (const [result, status] of failures) {
  Deno.test(`${result} answers ${status}`, async () => {
    const response = await joinCommunity(post('{"code":"x"}'), () => Promise.resolve({ result }));
    assertEquals([response.status, await response.json()], [status, { error: result }]);
  });
}
