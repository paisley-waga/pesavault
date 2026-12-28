"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  CreditCard,
  Home,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  INITIAL_ALERTS,
  INITIAL_BALANCE_KES,
  INITIAL_TRANSACTIONS,
} from "@/lib/mockData";
import {
  formatCurrentTimestamp,
  formatMoney,
  formatPhoneDisplay,
  generateMpesaReference,
} from "@/lib/format";
import type { Currency, SendMode, Transaction } from "@/lib/types";
import { WalletBalanceCard } from "./WalletBalanceCard";
import { moveToVault, releaseFromVault } from "../lib/vault";
import { VirtualVisaCard } from "./VirtualVisaCard";
import { INITIAL_SAVINGS_VAULTS, SavingsVaultsPanel, type SavingsVault } from "./SavingsVaultsPanel";
import { TransactionFeed } from "./TransactionFeed";
import { SendMoneyDrawer } from "./SendMoneyDrawer";
import { ReceiveSheet } from "./ReceiveSheet";
import { AlertsDrawer } from "./AlertsDrawer";
import { PricingTiersPanel } from "./PricingTiersPanel";
import { SpendAnalyticsPanel } from "./SpendAnalyticsPanel";
import { VaultPinModal } from "./VaultPinModal";

interface ToastState {
  id: number;
  message: string;
  tone: "mint" | "coral";
}

type NavTab = "home" | "card" | "activity";

const USE_DB = process.env.NEXT_PUBLIC_USE_DB === "1";
const STORAGE_KEY = USE_DB ? "pesavault_state_db_v1" : "pesavault_state_v1";
const ALERTS_READ_KEY = `${STORAGE_KEY}_alerts_read`;

export function PesaVaultApp() {
  const [balanceKes, setBalanceKes] = useState<number>(INITIAL_BALANCE_KES);
  const [currency, setCurrency] = useState<Currency>("KES");
  const [balanceVisible, setBalanceVisible] = useState<boolean>(false);
  const [savingsVaults, setSavingsVaults] = useState<SavingsVault[]>(INITIAL_SAVINGS_VAULTS);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [lockSignal, setLockSignal] = useState<number>(0);
  const [pinChallenge, setPinChallenge] = useState<{ title: string; subtitle: string; onVerified: () => void } | null>(null);
  const [transactions, setTransactions] =
    useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [alerts] = useState(INITIAL_ALERTS);
  const [hasUnreadAlerts, setHasUnreadAlerts] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.localStorage.getItem(ALERTS_READ_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const [sendOpen, setSendOpen] = useState<boolean>(false);
  const [sendInitialMode, setSendInitialMode] = useState<SendMode>("mpesa");
  const [receiveOpen, setReceiveOpen] = useState<boolean>(false);
  const [alertsOpen, setAlertsOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [toast, setToast] = useState<ToastState | null>(null);

  const cardSectionRef = useRef<HTMLDivElement>(null);
  const activitySectionRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastSubmitRef = useRef<number>(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          balanceKes?: number;
          transactions?: Transaction[];
          currency?: Currency;
          savingsVaults?: SavingsVault;
        };
        if (typeof parsed.balanceKes === "number" && Number.isFinite(parsed.balanceKes)) {
          setBalanceKes(parsed.balanceKes);
        }
        if (Array.isArray(parsed.transactions) && parsed.transactions.length > 0) {
          setTransactions(parsed.transactions);
        }
        if (parsed.currency === "KES" || parsed.currency === "USD") {
          setCurrency(parsed.currency);
        }
        if (Array.isArray(parsed.savingsVaults) && parsed.savingsVaults.length > 0) {
          setSavingsVaults(parsed.savingsVaults);
        }
      }
    } catch {
      // Ignore malformed storage
    }
    try {
  if (window.localStorage.getItem(ALERTS_READ_KEY) === "1") {
    setHasUnreadAlerts(false);
  }
} catch {
  // Ignore storage errors
}
setIsHydrated(true);
}, []);

useEffect(() => {
const syncAlertsRead = () => {
  try {
    if (window.localStorage.getItem(ALERTS_READ_KEY) === "1") {
      setHasUnreadAlerts(false);
    }
  } catch {
    // Ignore storage errors
  }
};
window.addEventListener("focus", syncAlertsRead);
return () => window.removeEventListener("focus", syncAlertsRead);
}, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ balanceKes, transactions, currency, savingsVaults })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [balanceKes, transactions, currency, savingsVaults, isHydrated]);

  const notify = (message: string, tone: "mint" | "coral" = "mint") => {
    const id = Date.now();
    setToast({ id, message, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 2600);
  };

  const { totalInflowKes, totalOutflowKes } = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => {
        if (tx.direction === "in") {
          acc.totalInflowKes += tx.amountKes;
        } else {
          acc.totalOutflowKes += tx.amountKes;
        }
        return acc;
      },
      { totalInflowKes: 0, totalOutflowKes: 0 }
    );
  }, [transactions]);

  const requestPin = useCallback((title: string, subtitle: string, onVerified: () => void) => {
    setPinChallenge({ title, subtitle, onVerified });
  }, []);

  const lockVaultNow = useCallback((reason = "Vault locked · Balances & card masked") => {
    setBalanceVisible(false);
    setSendOpen(false);
    setReceiveOpen(false);
    setPinChallenge(null);
    setLockSignal((n) => n + 1);
    notify(reason, "coral");
  }, [notify]);

  const [userName, setUserName] = useState("");
  useEffect(() => {
    if (!USE_DB) return;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUserName(data?.user?.name ?? ""))
      .catch(() => {});
  }, []);

  const loadDb = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/vaults", { cache: "no-store" });
      if (res.status === 401) window.location.href = "/login";
      if (!res.ok) return false;
      const data = (await res.json()) as {
        walletCents: string;
        vaults: { id: string; name: string; balanceCents: string; targetCents: string | null; apyPercent: number; lockLabel: string; accent: string }[];
      };
      setBalanceKes(Number(data.walletCents) / 100);
      setSavingsVaults(data.vaults.map((v) => ({ id: v.id, name: v.name, savedKes: Number(v.balanceCents) / 100, targetKes: Number(v.targetCents ?? 0) / 100, apyPercent: v.apyPercent, lockLabel: v.lockLabel, accent: v.accent === "coral" ? "coral" : "mint" })));
      const history = await fetch("/api/transactions", { cache: "no-store" });
      if (!history.ok) return false;
      setTransactions(((await history.json()) as { transactions: Transaction[] }).transactions);
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    if (!USE_DB || !isHydrated) return;
    void loadDb().then((ok) => {
      if (!ok) setToast({ id: Date.now(), message: "Could not load the database", tone: "coral" });
    });
  }, [isHydrated, loadDb]);

  const logOut = async () => {
    const res = await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    if (!res?.ok) {
      notify("Could not log out, please try again", "coral");
      return;
    }
    window.localStorage.removeItem(STORAGE_KEY);
    window.location.href = "/login";
  };

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      try {
        window.localStorage.removeItem(ALERTS_READ_KEY);
      } catch {
        // Ignore storage errors
      }
      setHasUnreadAlerts(true);
    } catch {
      // Ignore storage errors
    }
    setBalanceKes(INITIAL_BALANCE_KES);
    setTransactions(INITIAL_TRANSACTIONS);
    setSavingsVaults(INITIAL_SAVINGS_VAULTS);
    setCurrency("KES");
    if (USE_DB) void loadDb();
    setBalanceVisible(false);
    setLockSignal((n) => n + 1);
    notify("Demo reset to KES 148,500.00", "mint");
  }, [notify]);

  useEffect(() => {
    let timer = window.setTimeout(() => lockVaultNow("Auto-locked after 2 min inactivity"), 120000);
    const reset = () => { window.clearTimeout(timer); timer = window.setTimeout(() => lockVaultNow("Auto-locked after 2 min inactivity"), 120000); };
    const events = ["pointerdown", "keydown", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    return () => { window.clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, reset)); };
  }, [lockVaultNow]);

  const openSend = (mode: SendMode = "mpesa") => {
    const title = mode === "paybill" ? "Authorize Paybill Payment" : mode === "till" ? "Authorize Till Payment" : "Authorize M-Pesa Transfer";
    requestPin(title, "Enter your 4-digit Vault PIN to authorize", () => {
      setSendInitialMode(mode);
      setSendOpen(true);
    });
  };

  const dbBusyRef = useRef(false);
  const dbKeysRef = useRef(new Map<string, string>());

  // Sends one money request. A retry after a lost reply reuses the same key.
  const dbPost = async (url: string, body: object): Promise<boolean> => {
    if (dbBusyRef.current) return false;
    dbBusyRef.current = true;
    const signature = url + JSON.stringify(body);
    const idempotencyKey = dbKeysRef.current.get(signature) ?? crypto.randomUUID();
    dbKeysRef.current.set(signature, idempotencyKey);
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, idempotencyKey }) });
      if (res.status < 500) dbKeysRef.current.delete(signature);
      if (res.status === 401) window.location.href = "/login";
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        notify(data?.error ?? "Request failed", "coral");
        return false;
      }
      return true;
    } catch {
      notify("Network error, please try again", "coral");
      return false;
    } finally {
      dbBusyRef.current = false;
    }
  };

  const addVaultTx = (title: string, label: string, amountKes: number, direction: "in" | "out") => {
    const ref = generateMpesaReference();
    const tx: Transaction = { id: `tx-db-${Date.now()}`, title, subtitle: `${label} · ${ref}`, amountKes, direction, channel: "M-Pesa", category: "transfer", reference: ref, timestamp: formatCurrentTimestamp(), isNew: true };
    setTransactions((prev) => [tx, ...prev.map((t) => (t.isNew ? { ...t, isNew: false } : t))]);
  };

  const handleDepositVault = (vaultId: string, amountKes: number): boolean | Promise<boolean> => {
    if (USE_DB) {
      return dbPost("/api/vaults/deposit", { vaultId, amountCents: Math.round(amountKes * 100) }).then(async (ok) => {
        if (!ok) return false;
        const vault = savingsVaults.find((v) => v.id === vaultId);
        addVaultTx(`Locked: ${vault?.name ?? "Vault"}`, vault?.lockLabel ?? "Vault", amountKes, "out");
        await loadDb();
        notify(`Locked ${formatMoney(amountKes, "KES")}`, "mint");
        return true;
      });
    }
    const tv = savingsVaults.find((v) => v.id === vaultId);
    if (!tv) return false;

    let next: ReturnType<typeof moveToVault>;
    try {
      next = moveToVault(balanceKes, tv.savedKes, amountKes);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Vault lock failed", "coral");
      return false;
    }

    const ref = generateMpesaReference();
    setBalanceKes(next.wallet);
    setSavingsVaults((prev) => prev.map((v) => (v.id === vaultId ? { ...v, savedKes: next.vault } : v)));
    const tx: Transaction = { id: `tx-vault-${Date.now()}`, title: `Locked: ${tv.name}`, subtitle: `${tv.lockLabel} · ${ref}`, amountKes, direction: "out", channel: "M-Pesa", category: "transfer", reference: ref, timestamp: formatCurrentTimestamp(), isNew: true };
    setTransactions((prev) => [tx, ...prev.map((t) => (t.isNew ? { ...t, isNew: false } : t))]);
    notify(`Locked ${formatMoney(amountKes, "KES")} into ${tv.name}`, "mint");
    return true;
  };
  const handleUnlockVault = (vaultId: string) => {
    const tv = savingsVaults.find((v) => v.id === vaultId);
    if (!tv || !(tv.savedKes > 0)) return;

    let released = false;
    requestPin(`Unlock ${tv.name}`, `Verify PIN to release ${formatMoney(tv.savedKes, "KES")} to Main Wallet`, () => {
      if (released) return;
      released = true;

      if (USE_DB) {
        void dbPost("/api/vaults/release", { vaultId }).then(async (ok) => {
          if (!ok) return;
          addVaultTx(`Unlocked: ${tv.name}`, "MMF Vault Release", tv.savedKes, "in");
          await loadDb();
          notify(`Released ${formatMoney(tv.savedKes, "KES")} to Main Wallet`, "mint");
        });
        return;
      }

      const amt = tv.savedKes;
      const ref = generateMpesaReference();
      setBalanceKes((prev) => releaseFromVault(prev, amt).wallet);
      setSavingsVaults((prev) => prev.map((v) => (v.id === vaultId ? { ...v, savedKes: 0 } : v)));
      const tx: Transaction = { id: `tx-unlock-${Date.now()}`, title: `Unlocked: ${tv.name}`, subtitle: `MMF Vault Release · ${ref}`, amountKes: amt, direction: "in", channel: "M-Pesa", category: "transfer", reference: ref, timestamp: formatCurrentTimestamp(), isNew: true };
      setTransactions((prev) => [tx, ...prev.map((t) => (t.isNew ? { ...t, isNew: false } : t))]);
      notify(`Released ${formatMoney(amt, "KES")} to Main Wallet`, "mint");
    });
  };
  const handleCreateVault = (name: string, targetKes: number, lockLabel: string) => {
    if (USE_DB) {
      void dbPost("/api/vaults", { name, targetCents: Math.round(targetKes * 100), lockLabel }).then(async (ok) => {
        if (!ok) return;
        await loadDb();
        notify(`Created ${name}`, "mint");
      });
      return;
    }
    const apy = lockLabel.includes("12-Month") ? 13.4 : lockLabel.includes("6-Month") ? 12.6 : 12.2; setSavingsVaults((prev) => [...prev, { id: `vault-${Date.now()}`, name, targetKes, savedKes: 0, apyPercent: apy, lockLabel, accent: savingsVaults.length % 2 === 0 ? "mint" : "coral" }]); notify(`Created ${name} (${apy}% APY)`, "mint"); };
  const handleSendSubmit = async (payload: {
    mode: SendMode;
    recipientName: string;
    recipientNumber: string;
    accountNumber?: string;
    amountKes: number;
  }): Promise<Transaction> => {
    if (USE_DB) {
      const body = { mode: payload.mode, recipientName: payload.recipientName, recipientNumber: payload.recipientNumber, accountNumber: payload.accountNumber, amountCents: Math.round(payload.amountKes * 100) };
      // A retry after a lost reply reuses the same key, so money moves once.
      const signature = "payment" + JSON.stringify(body);
      const key = dbKeysRef.current.get(signature) ?? crypto.randomUUID();
      dbKeysRef.current.set(signature, key);
      const reply = await fetch("/api/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, idempotencyKey: key }) });
      if (reply.status < 500) dbKeysRef.current.delete(signature);
      if (reply.status === 401) window.location.href = "/login";
      const result = (await reply.json().catch(() => null)) as { error?: string; transaction?: Transaction } | null;
      if (!reply.ok || !result?.transaction) throw new Error(result?.error ?? "Payment failed");
      await loadDb();
      notify(`Simulated payment of ${formatMoney(result.transaction.amountKes, "KES")} (${result.transaction.reference})`, "mint");
      return result.transaction;
    }

    const idempotencyKey = `${payload.mode}-${payload.recipientNumber}-${payload.amountKes}-${Math.floor(Date.now() / 3000)}`;

    const res = await fetch("/api/transfer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        currentBalanceKes: balanceKes,
        idempotencyKey,
      }),
    });

    const data = (await res.json()) as {
      error?: string;
      transaction?: Transaction;
      newBalanceKes?: number;
    };

    if (!res.ok || !data.transaction) {
      throw new Error(data.error || "Server rejected transfer.");
    }

    const verifiedTx = data.transaction;
    setBalanceKes((prev) =>
      typeof data.newBalanceKes === "number"
        ? data.newBalanceKes
        : Math.max(0, Math.round((prev - payload.amountKes) * 100) / 100)
    );
    setTransactions((prev) => [
      verifiedTx,
      ...prev.map((tx) => (tx.isNew ? { ...tx, isNew: false } : tx)),
    ]);

    notify(
      `Server verified · Sent ${formatMoney(verifiedTx.amountKes, "KES")} (${verifiedTx.reference})`,
      "mint"
    );
    return verifiedTx;
  };

  const handleSimulateDeposit = (amountKes: number) => {
    if (USE_DB) {
      void dbPost("/api/receive", { amountCents: Math.round(amountKes * 100) }).then(async (ok) => {
        if (!ok) return;
        await loadDb();
        notify(`Received ${formatMoney(amountKes, "KES")} (simulated)`, "mint");
      });
      return;
    }
    const reference = generateMpesaReference();
    const newTx: Transaction = {
      id: `tx-in-${Date.now()}`,
      title: "M-Pesa Wallet Top-Up",
      subtitle: `Instant Deposit · ${reference}`,
      amountKes,
      direction: "in",
      channel: "M-Pesa",
      category: "income",
      reference,
      timestamp: formatCurrentTimestamp(),
      recipientNumber: "0712 489 201",
      isNew: true,
    };

    setBalanceKes((prev) => Math.round((prev + amountKes) * 100) / 100);
    setTransactions((prev) => [
      newTx,
      ...prev.map((tx) => (tx.isNew ? { ...tx, isNew: false } : tx)),
    ]);
    notify(`Received ${formatMoney(amountKes, "KES")} · ${reference}`, "mint");
  };

  const scrollToSection = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab === "home") {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (tab === "card") {
      cardSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }
    activitySectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="relative min-h-dvh w-full bg-[#090D16] sm:flex sm:items-center sm:justify-center sm:py-6">
      {/* Subtle Desktop Ambient Glows (strictly Mint + Coral) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden overflow-hidden sm:block"
      >
        <div className="absolute -left-24 top-1/4 h-[380px] w-[380px] rounded-full bg-[#10B981]/[0.07] blur-[120px]" />
        <div className="absolute -right-24 bottom-1/4 h-[380px] w-[380px] rounded-full bg-[#F43F5E]/[0.07] blur-[120px]" />
      </div>

      <div className="relative z-10 flex w-full flex-col items-center justify-center gap-6 overflow-x-clip pb-24 lg:flex-row lg:items-center lg:gap-8 lg:overflow-x-visible lg:px-6 lg:pb-0">
      {/* Centered Mobile-First App Frame */}
      <main className="relative flex min-h-dvh w-full shrink-0 flex-col bg-[#090D16] sm:min-h-[844px] sm:h-[min(880px,calc(100dvh-48px))] sm:max-w-[430px] sm:overflow-hidden sm:rounded-[38px] sm:border sm:border-white/[0.09] sm:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.92)]">
        {/* Toast Notification */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`pv-animate-toast fixed left-1/2 top-4 z-50 flex max-w-[360px] items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold shadow-2xl backdrop-blur-xl sm:absolute ${
              toast.tone === "coral"
                ? "border-[#F43F5E]/40 bg-[#121826]/95 text-[#F43F5E]"
                : "border-[#10B981]/40 bg-[#121826]/95 text-[#10B981]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                toast.tone === "coral" ? "bg-[#F43F5E]" : "bg-[#10B981]"
              }`}
            />
            <span className="truncate text-slate-100">{toast.message}</span>
          </div>
        )}

        {/* Scrollable App Content */}
        <div
          ref={scrollContainerRef}
          className="pv-scroll flex-1 overflow-y-auto px-4 pb-24 pt-5"
        >
                    {/* Header */}
      <header className="mb-5 flex flex-nowrap items-center justify-between gap-1.5 sm:gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-[#10B981]/35 bg-[#121826] shadow-[0_0_24px_-6px_rgba(16,185,129,0.55)] sm:h-10 sm:w-10">
            <Wallet className="h-[18px] w-[18px] text-[#10B981] sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[14px] font-bold tracking-tight text-slate-50 sm:text-[15px]">
                Pesa<span className="text-[#10B981]">Vault</span>
              </span>
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F43F5E]" />
            </div>
            <p className="truncate text-[10.5px] text-slate-400 sm:text-[11px]">
              {userName ? `Jambo, ${userName} · Demo` : "Jambo · Demo data"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {USE_DB && (
            <a
              href="/insights"
              className="flex h-8 items-center whitespace-nowrap rounded-full border border-white/10 bg-[#121826]/90 px-2.5 text-[11px] font-semibold text-slate-200 hover:border-[#10B981]/40 hover:text-[#10B981] sm:h-10 sm:px-3 sm:text-xs"
            >
              Insights
            </a>
          )}
          {USE_DB && (
            <button
              type="button"
              onClick={logOut}
              aria-label="Log out"
              title="Log out"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#121826]/90 text-slate-200 hover:border-[#F43F5E]/40 hover:text-[#F43F5E] sm:h-10 sm:w-10"
            >
              <LogOut className="h-[15px] w-[15px] sm:h-[16px] sm:w-[16px]" />
            </button>
          )}
          {!USE_DB && (
            <button
              type="button"
              onClick={resetDemo}
              aria-label="Reset demo balance and transactions"
              title="Reset Demo"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#121826]/90 text-slate-200 transition-colors hover:border-[#F43F5E]/40 hover:text-[#F43F5E] active:scale-95 sm:h-10 sm:w-10"
            >
              <RotateCcw className="h-[15px] w-[15px] sm:h-[16px] sm:w-[16px]" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setAlertsOpen(true);
    setHasUnreadAlerts(false);
    try {
      window.localStorage.setItem(ALERTS_READ_KEY, "1");
    } catch {
      // Ignore storage quota errors
    }
            }}
            aria-label="Open alerts"
            className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#121826]/90 text-slate-200 transition-colors hover:border-[#F43F5E]/40 hover:text-white active:scale-95 sm:h-10 sm:w-10"
          >
            <Bell className="h-[16px] w-[16px] sm:h-[18px] sm:w-[18px]" />
            {hasUnreadAlerts && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F43F5E] ring-2 ring-[#121826] shadow-[0_0_8px_#F43F5E] sm:right-2 sm:top-2" />
            )}
          </button>

          <div
            aria-label="Profile initials PW"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#10B981]/30 bg-gradient-to-br from-[#10B981]/25 to-[#F43F5E]/20 text-[10.5px] font-bold tracking-wider text-slate-50 sm:h-10 sm:w-10 sm:text-xs"
          >
            PW
          </div>
        </div>
      </header>

          {/* Main Sections */}
          <div className="space-y-6">
            <WalletBalanceCard
              balanceKes={balanceKes}
              currency={currency}
              balanceVisible={balanceVisible}
              totalInflowKes={totalInflowKes}
              totalOutflowKes={totalOutflowKes}
              onToggleVisibility={() => setBalanceVisible((v) => !v)}
              onCurrencyChange={(next) => {
                setCurrency(next);
                notify(`Switched display to ${next}`, "mint");
              }}
              onOpenSend={openSend}
              onOpenReceive={() => setReceiveOpen(true)}
              onFocusCard={() => scrollToSection("card")}
            />

            <div ref={cardSectionRef}>
              <VirtualVisaCard currency={currency} lockSignal={lockSignal} onRequestPin={requestPin} onNotify={notify} />
            </div>

            <SavingsVaultsPanel currency={currency} balanceKes={balanceKes} vaults={savingsVaults} onDepositVault={handleDepositVault} onUnlockVault={handleUnlockVault} onCreateVault={handleCreateVault} />

              <div ref={activitySectionRef}>
              <TransactionFeed
                transactions={transactions}
                currency={currency}
                balanceVisible={balanceVisible}
                onNotify={notify}
              />
            </div>

            {/* Subtle Security Footer */}
            <footer className="flex items-center justify-center gap-1.5 pb-2 text-[10.5px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
              <span>Independent demo · Simulated balances only</span>
            </footer>
          </div>
        </div>

        {/* Sticky Bottom Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-white/[0.08] bg-[#090D16]/90 px-4 pb-3 pt-2.5 backdrop-blur-xl sm:absolute sm:bottom-0 sm:left-0 sm:translate-x-0"
        >
          <div className="grid grid-cols-4 items-center gap-1">
            <button
              type="button"
              onClick={() => scrollToSection("home")}
              className={`flex flex-col items-center gap-1 rounded-2xl py-1 text-[10.5px] font-medium transition-colors ${
                activeTab === "home"
                  ? "text-[#10B981]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Home className="h-[19px] w-[19px]" />
              <span>Home</span>
            </button>

            <button
          type="button"
          onClick={() => scrollToSection("card")}
          className={`flex flex-col items-center gap-1 rounded-2xl py-1 text-[10.5px] font-medium transition-colors ${
            activeTab === "card"
              ? "text-[#F43F5E]"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <CreditCard className="h-[19px] w-[19px]" />
          <span>Visa Card</span>
        </button>

        <button
          type="button"
          onClick={() => openSend("mpesa")}
          className="flex flex-col items-center gap-1 rounded-2xl py-1 text-[10.5px] font-medium text-slate-300 transition-colors hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]/60"
        >
          <span className="flex h-6 w-10 items-center justify-center rounded-full border border-white/15 bg-[#121826] text-slate-200">
            <ArrowUpRight className="h-4 w-4 stroke-[2]" />
          </span>
          <span>Send</span>
        </button>

        <button
          type="button"
          onClick={() => scrollToSection("activity")}
          className={`flex flex-col items-center gap-1 rounded-2xl py-1 text-[10.5px] font-medium transition-colors ${
            activeTab === "activity"
              ? "text-[#10B981]"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Activity className="h-[19px] w-[19px]" />
          <span>Activity</span>
        </button>
      </div>
        </nav>

        {/* Bottom Drawers */}
        <SendMoneyDrawer
          key={`${sendInitialMode}-${sendOpen}`}
          isOpen={sendOpen}
          initialMode={sendInitialMode}
          balanceKes={balanceKes}
          currency={currency}
          onClose={() => setSendOpen(false)}
          onSubmitSend={handleSendSubmit}
          onNotify={notify}
        />

        <ReceiveSheet
          isOpen={receiveOpen}
          onClose={() => setReceiveOpen(false)}
          onSimulateDeposit={handleSimulateDeposit}
          onNotify={notify}
        />

        <VaultPinModal isOpen={Boolean(pinChallenge)} actionTitle={pinChallenge?.title ?? ""} actionSubtitle={pinChallenge?.subtitle} onClose={() => setPinChallenge(null)} onSuccess={() => { const fn = pinChallenge?.onVerified; setPinChallenge(null); fn?.(); }} />

          <AlertsDrawer
          isOpen={alertsOpen}
          alerts={alerts}
          onClose={() => setAlertsOpen(false)}
        />
      </main>

      <div className="flex w-full max-w-[430px] flex-col gap-6 lg:max-w-xl">
        <SpendAnalyticsPanel
          transactions={transactions}
          balanceKes={balanceKes}
          currency={currency}
          balanceVisible={balanceVisible}
          totalInflowKes={totalInflowKes}
          totalOutflowKes={totalOutflowKes}
          onSimulateDeposit={handleSimulateDeposit}
        />
        <div className="hidden lg:block">
          <PricingTiersPanel />
        </div>
      </div>
      </div>
    </div>
  );
}
