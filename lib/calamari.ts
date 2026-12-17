import { products } from "@/config/products";

// Calamari reseller API: https://docs.calamari.lol/developers/reseller-api/overview
const GENERATE_URL = "https://calamari.lol/api/panel/api/licenses/generate";
const PROJECT_TOKEN = process.env.CALAMARI_TOKEN ?? "bcd7f2a4"; // public project token
export const CALAMARI_BRAND_ID = 1; // "Calamari" brand from your license options

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** The Calamari license type for a shop option, or null if that option isn't sold through Calamari. */
export function getCalamariTypeId(productId: string, optionName: string): number | null {
  const option = products
    .find((p) => p.id === productId)
    ?.options.find((o) => o.name === optionName);
  return option?.calamariTypeId ?? null;
}

/**
 * Generates `quantity` keys. This CHARGES your Calamari balance on every call
 * and has no duplicate protection, so it must never be retried automatically.
 */
export async function generateCalamariKeys(typeId: number, quantity: number): Promise<string[]> {
  const apiKey = process.env.CALAMARI_API_KEY;
  if (!apiKey) throw new Error("CALAMARI_API_KEY is not set");

  const url = new URL(GENERATE_URL);
  url.searchParams.set("token", PROJECT_TOKEN);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("type_id", String(typeId));
  url.searchParams.set("brand_id", String(CALAMARI_BRAND_ID));
  url.searchParams.set("quantity", String(quantity));

  const res = await fetch(url, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  const text = (await res.text()).trim();

  // The URL (which contains the API key) is deliberately never put in errors.
  if (!res.ok) throw new Error(`Calamari error ${res.status}: ${text.slice(0, 200)}`);

  const keys = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const valid = keys.filter((k) => UUID.test(k));
  if (valid.length !== quantity) {
    console.error(`Calamari returned ${valid.length} valid keys, expected ${quantity}`);
  }
  return valid;
}