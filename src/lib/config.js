const PLACEHOLDER_SUPABASE_URLS = new Set(["", "https://your-project-id.supabase.co"]);
const PLACEHOLDER_SUPABASE_KEYS = new Set(["", "your-supabase-anon-key"]);
const PLACEHOLDER_CHAPA_KEYS = new Set([
  "",
  "pk_test_your-chapa-public-key",
  "CHAPUBK_TEST-your-chapa-public-key",
  "CHAPA_TEST_PUB_your-chapa-public-key",
]);

function readEnv(key) {
  return String(import.meta.env?.[key] ?? "").trim();
}

const supabaseUrl = readEnv("VITE_SUPABASE_URL").replace(/\/+$/, "");
const supabaseAnonKey = readEnv("VITE_SUPABASE_ANON_KEY");
const chapaPublicKey = readEnv("VITE_CHAPA_PUBLIC_KEY");
const explicitWebhookUrl = readEnv("VITE_CHAPA_WEBHOOK_URL");

const isSupabaseUrlValid =
  /^https?:\/\/.+/.test(supabaseUrl) &&
  !PLACEHOLDER_SUPABASE_URLS.has(supabaseUrl) &&
  !supabaseUrl.includes("your-project-id");

const isSupabaseKeyValid =
  supabaseAnonKey.length > 0 &&
  !PLACEHOLDER_SUPABASE_KEYS.has(supabaseAnonKey);

const isSupabaseConfigured = isSupabaseUrlValid && isSupabaseKeyValid;

const isChapaKeyValid =
  chapaPublicKey.length > 0 &&
  !PLACEHOLDER_CHAPA_KEYS.has(chapaPublicKey) &&
  (chapaPublicKey.startsWith("CHAPA_TEST_PUB_") ||
    chapaPublicKey.startsWith("CHAPUBK_") ||
    chapaPublicKey.startsWith("pk_test_") ||
    chapaPublicKey.startsWith("pk_live_"));

const chapaWebhookUrl =
  explicitWebhookUrl ||
  (isSupabaseUrlValid ? `${supabaseUrl}/functions/v1/chapa-webhook` : "");

export const config = Object.freeze({
  supabase: Object.freeze({
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
    isConfigured: isSupabaseConfigured,
  }),
  chapa: Object.freeze({
    publicKey: chapaPublicKey,
    webhookUrl: chapaWebhookUrl,
    isConfigured: isChapaKeyValid,
  }),
});

if (!config.supabase.isConfigured) {
  console.warn(
    "Supabase environment variables are missing or invalid. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env."
  );
}

if (!config.chapa.isConfigured) {
  console.warn(
    "Chapa Public Key is missing or invalid. Set VITE_CHAPA_PUBLIC_KEY in .env."
  );
}
