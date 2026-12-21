const SUPABASE_URL = "https://burbeqdigibuyraxnscp.supabase.co";
const SUPABASE_KEY = "sb_publishable_By-QsrAvbUDoYnkOdAVsuA_-5eGJWB9";

let supabaseClient = null;

function initSupabaseClient() {
  if (supabaseClient) return supabaseClient;
  if (window.supabase && typeof window.supabase.createClient === "function") {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
  return supabaseClient;
}

window.SchoolCloud = {
  url: SUPABASE_URL,
  key: SUPABASE_KEY,
  client: () => initSupabaseClient(),

  async loadState() {
    const client = initSupabaseClient();
    if (!client) return null;
    try {
      const { data, error } = await client
        .from("school_state")
        .select("payload")
        .eq("id", "main")
        .maybeSingle();
      if (error) {
        console.warn("Supabase loadState:", error.message);
        return null;
      }
      return data?.payload || null;
    } catch (err) {
      console.warn("Supabase loadState error:", err);
      return null;
    }
  },

  async saveState(payload) {
    const client = initSupabaseClient();
    if (!client) return false;
    try {
      const { error } = await client
        .from("school_state")
        .upsert({ id: "main", payload, updated_at: new Date().toISOString() });
      if (error) {
        console.warn("Supabase saveState:", error.message);
        return false;
      }
      return true;
    } catch (err) {
      console.warn("Supabase saveState error:", err);
      return false;
    }
  },

  subscribeState(onChange) {
    const client = initSupabaseClient();
    if (!client) return null;
    return client
      .channel("school_state_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "school_state", filter: "id=eq.main" },
        (evt) => {
          const nextPayload = evt.new?.payload;
          if (nextPayload && typeof onChange === "function") {
            onChange(nextPayload);
          }
        }
      )
      .subscribe();
  }
};
