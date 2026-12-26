// The arrow keeps the direction clear without relying on colour.
export function hiddenAmount(direction: "in" | "out", currency: string) {
  return `${direction === "in" ? "↓" : "↑"} ${currency} ••••••`;
}
