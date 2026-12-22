import type { Currency } from "./types";

export const KES_PER_USD = 129.5;

export function convertFromKes(amountKes: number, currency: Currency): number {
  if (currency === "USD") {
    return amountKes / KES_PER_USD;
  }
  return amountKes;
}

export function formatMoney(
  amountKes: number,
  currency: Currency,
  options?: { signed?: "in" | "out"; compact?: boolean }
): string {
  const value = convertFromKes(Math.abs(amountKes), currency);
  const formatted = new Intl.NumberFormat("en-KE", {
    minimumFractionDigits: options?.compact ? 0 : 2,
    maximumFractionDigits: options?.compact ? 0 : 2,
  }).format(value);

  const prefix =
    options?.signed === "in" ? "+" : options?.signed === "out" ? "-" : "";

  return `${prefix}${currency} ${formatted}`;
}

export function formatMaskedMoney(currency: Currency): string {
  return `${currency} ••••••`;
}

export function generateMpesaReference(): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const alphanumeric = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  // Match realistic M-Pesa 10-char format (e.g. SGL8K92M1P)
  let code = "S";
  code += letters[Math.floor(Math.random() * letters.length)];
  code += letters[Math.floor(Math.random() * letters.length)];
  for (let i = 0; i < 7; i++) {
    code += alphanumeric[Math.floor(Math.random() * alphanumeric.length)];
  }
  return code;
}

export function formatCurrentTimestamp(): string {
  const now = new Date();
  const time = now.toLocaleTimeString("en-KE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `Today, ${time}`;
}

export function sanitizeKenyanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("254") && digits.length === 12) {
    return `0${digits.slice(3)}`;
  }
  return digits;
}

export function formatPhoneDisplay(raw: string): string {
  const clean = sanitizeKenyanPhone(raw);
  if (clean.length === 10) {
    return `${clean.slice(0, 4)} ${clean.slice(4, 7)} ${clean.slice(7)}`;
  }
  return raw;
}
