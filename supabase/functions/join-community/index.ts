import { withSupabase } from "@supabase/server";
import { joinCommunity } from "./handler.ts";

export default {
  fetch: withSupabase(
    { auth: "user" },
    (request, { supabaseAdmin, userClaims }) =>
      joinCommunity(request, async (code) => {
        // The user comes from the verified session, never from the request body.
        const { data, error } = await supabaseAdmin
          .rpc("join_community", { p_user_id: userClaims!.id, p_code: code })
          .single();
        if (error) throw new Error(`join_community failed: ${error.code}`);
        const row = data as {
          result:
            | "joined"
            | "invalid_code"
            | "too_many_attempts"
            | "other_community"
            | "unknown_user";
          community_id: string;
          community_name: string;
          role: "member" | "reviewer";
        };
        return row.result === "joined"
          ? {
            result: row.result,
            community: { id: row.community_id, name: row.community_name },
            role: row.role,
          }
          : { result: row.result };
      }),
  ),
};
