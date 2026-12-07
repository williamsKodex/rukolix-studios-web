"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getCurrencies } from "@/lib/api/currency";

const CurrencyContext = createContext(null);

const STORAGE_KEY = "rukolix_currency";

function readStoredCode() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredCode(code) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // localStorage can throw in private-browsing/quota-exceeded cases --
    // the selection just won't survive a refresh, which is fine.
  }
}

/**
 * Single source of truth for "what currency is currently being
 * displayed". Loads the admin-managed currency list from the backend
 * once, resolves a starting selection (localStorage pick, else the
 * base currency), and exposes conversion helpers so any component can
 * render a base-currency amount in the visitor's/distributor's chosen
 * currency without knowing about rates itself.
 *
 * This provider is intentionally auth-agnostic -- it works the same
 * for an anonymous site visitor and inside the Studio. Syncing a
 * logged-in distributor's saved `preferred_currency` onto this
 * context is handled separately (see DistributorCurrencySync in the
 * Studio dashboard layout) so this file has no dependency on
 * AuthContext and can sit at the very root of the app.
 */
export function CurrencyProvider({ children }) {
  const [currencies, setCurrencies] = useState([]);
  const [baseCurrencyCode, setBaseCurrencyCode] = useState("NGN");
  // Currencies each payment gateway can charge in right now (Phase 9).
  const [chargeCurrencies, setChargeCurrencies] = useState({});
  const [selectedCode, setSelectedCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    getCurrencies()
      .then((data) => {
        if (cancelled) return;
        const list = data.currencies || [];
        setCurrencies(list);
        setBaseCurrencyCode(data.base_currency || "NGN");
        setChargeCurrencies(data.charge_currencies || {});

        const stored = readStoredCode();
        const validStored = stored && list.some((c) => c.code === stored);
        setSelectedCode(validStored ? stored : data.base_currency || "NGN");
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load currency list.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * Change the active currency. Always updates localStorage so the
   * pick survives a refresh for an anonymous visitor; whether it also
   * gets persisted to an account is the caller's responsibility (see
   * SettingsModal, which also calls the distributor API).
   */
  const setCurrency = useCallback((code) => {
    if (!code) return;
    const upper = code.toUpperCase();
    setSelectedCode(upper);
    writeStoredCode(upper);
  }, []);

  const currency = useMemo(
    () => currencies.find((c) => c.code === selectedCode) || currencies.find((c) => c.is_base) || null,
    [currencies, selectedCode]
  );

  /** Convert a base-currency amount into the active currency, as a plain number. */
  const convert = useCallback(
    (amountInBase) => {
      const amount = parseFloat(amountInBase || 0);
      if (!currency) return amount;
      return amount * parseFloat(currency.rate || 1);
    },
    [currency]
  );

  /** Format a number already in `cur` (symbol, position and decimals of that currency). */
  const formatIn = useCallback((amount, cur) => {
    const decimals = Number.isInteger(cur?.decimals) ? cur.decimals : 2;
    const symbol = cur?.symbol ?? "₦";
    const position = cur?.symbol_position ?? "before";
    const number = Number(amount || 0).toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return position === "after" ? `${number}${symbol}` : `${symbol}${number}`;
  }, []);

  /** Convert + format a base-currency amount into a display string, e.g. "$12.50". */
  const format = useCallback((amountInBase) => formatIn(convert(amountInBase), currency), [convert, currency, formatIn]);

  /**
   * Studios Phase 9: show an amount the API gave in `sourceCode` (usually the
   * base, NGN) in the chosen currency. Unknown source currencies are shown
   * as they are, never guessed.
   */
  const formatFrom = useCallback(
    (amount, sourceCode) => {
      if (amount === null || amount === undefined || amount === "") return "—";
      const code = (sourceCode || baseCurrencyCode).toUpperCase();
      if (code === baseCurrencyCode) return format(amount);
      const source = currencies.find((c) => c.code === code);
      if (!source || !parseFloat(source.rate)) {
        const v = Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return `${code} ${v}`;
      }
      return format(parseFloat(amount) / parseFloat(source.rate));
    },
    [baseCurrencyCode, currencies, format]
  );

  const value = useMemo(
    () => ({
      currencies,
      currency,
      currencyCode: currency?.code ?? baseCurrencyCode,
      baseCurrencyCode,
      loading,
      error,
      setCurrency,
      convert,
      format,
      formatFrom,
      formatIn,
      chargeCurrencies,
    }),
    [currencies, currency, baseCurrencyCode, loading, error, setCurrency, convert, format, formatFrom, formatIn, chargeCurrencies]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return ctx;
}

/** Like useCurrency, but null outside a CurrencyProvider (for shared components). */
export function useCurrencyOptional() {
  return useContext(CurrencyContext);
}
