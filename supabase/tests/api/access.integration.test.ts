// Needs `supabase start`. Signs in real accounts and reads through the same API the app uses.
import { assertEquals } from "@std/assert";

const env = (name: string) => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not set`);
  return value;
};
const url = env("EXPO_PUBLIC_SUPABASE_URL");
const publishableKey = env("EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const secretKey = env("SUPABASE_SECRET_KEY");

const headers = (key: string, token?: string) => ({
  apikey: key,
  "Content-Type": "application/json",
  Prefer: "return=representation",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

async function admin(method: string, path: string, body?: unknown) {
  const response = await fetch(`${url}${path}`, {
    method,
    headers: headers(secretKey),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${text}`);
  return text ? JSON.parse(text) : null;
}

/** Creates an account in its own community, with one contractor and one item in the queue. */
async function addNeighborhood(role: "member" | "reviewer") {
  const credentials = {
    email: `${crypto.randomUUID()}@example.com`,
    password: crypto.randomUUID(),
  };
  const user = await admin("POST", "/auth/v1/admin/users", { ...credentials, email_confirm: true });
  const [community] = await admin("POST", "/rest/v1/communities", {
    name: "API test",
    invite_code_hash: `$2a$04$${"a".repeat(53)}`,
    timezone: "America/Chicago",
  });
  const community_id = community.id;
  await admin("POST", "/rest/v1/members", { user_id: user.id, community_id, role });
  const [contractor] = await admin("POST", "/rest/v1/contractors", {
    community_id,
    name: "API Plumbing",
    trade: "plumbing",
  });
  const [mention] = await admin("POST", "/rest/v1/mentions", {
    community_id,
    contractor_id: contractor.id,
    user_id: user.id,
    source: "in_app",
    type: "experience",
    rating: "mixed",
    firsthand: true,
    occurred_at: new Date().toISOString(),
    status: "counted",
  });
  await admin("POST", "/rest/v1/review_queue", {
    community_id,
    kind: "reported",
    mention_id: mention.id,
  });

  const signIn = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: headers(publishableKey),
    body: JSON.stringify(credentials),
  });
  const { access_token: token } = await signIn.json();
  return {
    token: token as string,
    contractorId: contractor.id as string,
    remove: async () => {
      await admin("DELETE", `/rest/v1/communities?id=eq.${community_id}`);
      await admin("DELETE", `/auth/v1/admin/users/${user.id}`);
    },
  };
}

async function read(path: string, token?: string) {
  const response = await fetch(`${url}/rest/v1/${path}`, {
    headers: headers(publishableKey, token),
  });
  return { status: response.status, body: await response.json() };
}

Deno.test("the API keeps communities apart and the queue to reviewers", async (t) => {
  const member = await addNeighborhood("member");
  const reviewer = await addNeighborhood("reviewer");
  try {
    await t.step("a member reads only their own contractors", async () => {
      const { status, body } = await read("contractors?select=id", member.token);
      assertEquals([status, body], [200, [{ id: member.contractorId }]]);
    });
    await t.step("a member reads only their own evidence", async () => {
      const { status, body } = await read("evidence?select=contractor_id", member.token);
      assertEquals([status, body], [200, [{ contractor_id: member.contractorId }]]);
    });
    await t.step("a member sees an empty queue", async () => {
      const { status, body } = await read("review_queue?select=id", member.token);
      assertEquals([status, body], [200, []]);
    });
    await t.step("a reviewer sees only their own queue", async () => {
      const { status, body } = await read("review_queue?select=id", reviewer.token);
      assertEquals([status, body.length], [200, 1]);
    });
    await t.step("a member cannot read pseudonyms", async () => {
      assertEquals((await read("people?select=id", member.token)).status, 403);
    });
    await t.step("a member cannot make themselves a reviewer", async () => {
      const response = await fetch(`${url}/rest/v1/members?role=eq.member`, {
        method: "PATCH",
        headers: headers(publishableKey, member.token),
        body: JSON.stringify({ role: "reviewer" }),
      });
      await response.body?.cancel();
      assertEquals(response.status, 403);
    });
    await t.step("someone who is not signed in is refused", async () => {
      assertEquals((await read("contractors?select=id")).status, 401);
    });
  } finally {
    await member.remove();
    await reviewer.remove();
  }
});
