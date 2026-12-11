export const chapaPublicKey = (
  import.meta.env.VITE_CHAPA_PUBLIC_KEY || ""
).trim();

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || "")
  .trim()
  .replace(/\/+$/, "");

export const chapaWebhookUrl = (
  import.meta.env.VITE_CHAPA_WEBHOOK_URL ||
  (supabaseUrl && !supabaseUrl.includes("your-project-id")
    ? `${supabaseUrl}/functions/v1/chapa-webhook`
    : "")
).trim();

const PLACEHOLDER_KEYS = new Set([
  "pk_test_your-chapa-public-key",
  "CHAPUBK_TEST-your-chapa-public-key",
  "CHAPA_TEST_PUB_your-chapa-public-key",
]);

export const isChapaConfigured =
  chapaPublicKey.length > 0 &&
  !PLACEHOLDER_KEYS.has(chapaPublicKey) &&
  (chapaPublicKey.startsWith("CHAPA_TEST_PUB_") ||
    chapaPublicKey.startsWith("CHAPUBK_") ||
    chapaPublicKey.startsWith("pk_test_"));

if (!isChapaConfigured) {
  console.warn(
    "Chapa Public Key is missing or invalid. Set VITE_CHAPA_PUBLIC_KEY (e.g. CHAPA_TEST_PUB_...) in your .env file."
  );
}
