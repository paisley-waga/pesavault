import type { AlertItem, QuickPreset, SendMode, Transaction } from "./types";

export const INITIAL_BALANCE_KES = 148500.0;

export const CARD_HOLDER_NAME = "PAISLEY WAGA";

export const VIRTUAL_CARD = {
  brand: "VISA",
  tier: "INFINITE VIRTUAL",
  maskedNumber: "••••  ••••  ••••  8492",
  fullNumber: "4532  8910  2476  8492",
  expiry: "09/29",
  cvv: "734",
  monthlyLimitKes: 250000,
  monthlySpentKes: 41650,
};

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-retainer-01",
    title: "Client Retainer Inflow",
    subtitle: "Savannah Labs Ltd · Bank to M-Pesa",
    amountKes: 95000,
    direction: "in",
    channel: "Bank Inflow",
    category: "income",
    reference: "SGL4N82K7R",
    timestamp: "Today, 09:42 AM",
    recipientNumber: "Paybill 522522",
  },
  {
    id: "tx-java-02",
    title: "Java House Westlands",
    subtitle: "Sarit Centre · Buy Goods Till",
    amountKes: 1850,
    direction: "out",
    channel: "Buy Goods Till",
    category: "dining",
    reference: "SGL3P19X4D",
    timestamp: "Today, 08:15 AM",
    recipientNumber: "548921",
  },
  {
    id: "tx-naivas-03",
    title: "Naivas Supermarkets",
    subtitle: "Kilimani Branch · Virtual Visa",
    amountKes: 6420,
    direction: "out",
    channel: "Virtual Visa",
    category: "groceries",
    reference: "VSA792041M",
    timestamp: "Yesterday, 06:28 PM",
  },
  {
    id: "tx-safaricom-04",
    title: "Safaricom Bundles",
    subtitle: "5G Work Plan · 45GB Monthly",
    amountKes: 2500,
    direction: "out",
    channel: "Paybill",
    category: "telecom",
    reference: "SGK9Q44T2W",
    timestamp: "Yesterday, 01:05 PM",
    recipientNumber: "100100",
    accountNumber: "0712 489 201",
  },
  {
    id: "tx-kplc-05",
    title: "KPLC Prepaid Token",
    subtitle: "Meter 1428 9910 382 · Paybill",
    amountKes: 3500,
    direction: "out",
    channel: "Paybill",
    category: "utilities",
    reference: "SGK5M28H6B",
    timestamp: "Dec 20, 07:50 PM",
    recipientNumber: "888880",
    accountNumber: "14289910382",
  },
  {
    id: "tx-uber-06",
    title: "Uber Nairobi Trip",
    subtitle: "Westlands → Upper Hill · Visa",
    amountKes: 680,
    direction: "out",
    channel: "Virtual Visa",
    category: "transport",
    reference: "VSA614820P",
    timestamp: "Dec 20, 02:18 PM",
  },
  {
    id: "tx-refund-07",
    title: "Wanjiku Mwangi",
    subtitle: "Dinner split · M-Pesa Received",
    amountKes: 4200,
    direction: "in",
    channel: "M-Pesa",
    category: "transfer",
    reference: "SGJ8V31L9C",
    timestamp: "Dec 19, 09:11 PM",
    recipientNumber: "0722 618 409",
  },
];

export const QUICK_PRESETS: Record<SendMode, QuickPreset[]> = {
  mpesa: [
    { label: "Wanjiku", name: "Wanjiku Mwangi", number: "0722618409" },
    { label: "Brian O.", name: "Brian Otieno", number: "0714892310" },
    { label: "Amina K.", name: "Amina Kamau", number: "0112456780" },
  ],
  till: [
    { label: "Java House", name: "Java House Westlands", number: "548921" },
    { label: "Naivas", name: "Naivas Kilimani", number: "194500" },
    { label: "Carrefour", name: "Carrefour Two Rivers", number: "802411" },
  ],
  paybill: [
    {
      label: "KPLC Token",
      name: "KPLC Prepaid",
      number: "888880",
      accountNumber: "14289910382",
    },
    {
      label: "Zuku Fiber",
      name: "Zuku Home Fiber",
      number: "320320",
      accountNumber: "409821",
    },
    {
      label: "Safaricom",
      name: "Safaricom Bundles",
      number: "100100",
      accountNumber: "0712489201",
    },
  ],
};

export const INITIAL_ALERTS: AlertItem[] = [
  {
    id: "alert-1",
    title: "Virtual Visa Spend Alert",
    message: "KES 6,420.00 charged at Naivas Supermarkets Kilimani.",
    time: "Yesterday · 6:28 PM",
    priority: "high",
  },
  {
    id: "alert-2",
    title: "Inflow Settled Instantly",
    message: "KES 95,000.00 from Savannah Labs Ltd is now available.",
    time: "Today · 9:42 AM",
    priority: "normal",
  },
  {
    id: "alert-3",
    title: "Zero-Fee M-Pesa Active",
    message: "Send up to KES 50,000 today with zero PesaVault transfer fees.",
    time: "Dec 22 · 6:00 AM",
    priority: "normal",
  },
];

export const AMOUNT_CHIPS = [500, 1500, 5000, 10000];
