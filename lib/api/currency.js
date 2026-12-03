import { apiFetch } from "@/lib/api/client";

/**
 * @returns {Promise<{
 *   base_currency: string,
 *   currencies: Array<{ id: number, code: string, name: string, symbol: string, symbol_position: 'before'|'after', rate: string, is_base: boolean }>,
 * }>}
 */
export function getCurrencies() {
  return apiFetch("/currencies", { auth: false });
}

/** Persists the logged-in distributor's preferred display currency. */
export function setDistributorCurrencyPreference(code) {
  return apiFetch("/distributor/currency-preference", {
    method: "POST",
    body: { currency: code },
  });
}
