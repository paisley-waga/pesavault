export type Currency = "KES" | "USD";

export type SendMode = "mpesa" | "till" | "paybill";

export type TransactionDirection = "in" | "out";

export type TransactionChannel =
  | "M-Pesa"
  | "Buy Goods Till"
  | "Paybill"
  | "Virtual Visa"
  | "Bank Inflow";

export type TransactionCategory =
  | "dining"
  | "groceries"
  | "telecom"
  | "income"
  | "transport"
  | "utilities"
  | "transfer"
  | "subscription";

export interface Transaction {
  id: string;
  title: string;
  subtitle: string;
  amountKes: number;
  direction: TransactionDirection;
  channel: TransactionChannel;
  category: TransactionCategory;
  reference: string;
  timestamp: string;
  recipientNumber?: string;
  accountNumber?: string;
  isNew?: boolean;
}

export interface SendPayload {
  mode: SendMode;
  recipientName: string;
  recipientNumber: string;
  accountNumber?: string;
  amountKes: number;
}

export interface QuickPreset {
  label: string;
  name: string;
  number: string;
  accountNumber?: string;
}

export interface AlertItem {
  id: string;
  title: string;
  message: string;
  time: string;
  priority: "high" | "normal";
}
