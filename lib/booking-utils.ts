import type { BookingLineItem } from "@/lib/booking-types";

export function computeTotalPriceText(items: BookingLineItem[]): string {
  const numeric = items.filter((item) => typeof item.price === "number");
  const fromPriced = items.filter((item) => typeof item.price === "string");

  const sum = numeric.reduce((acc, item) => acc + (item.price as number), 0);
  if (fromPriced.length === 0) {
    return `${sum} KD`;
  }

  const firstFrom = fromPriced[0]?.price ?? "FROM 1 KD";
  if (numeric.length === 0) {
    return String(firstFrom);
  }

  return `${sum} KD + ${firstFrom}`;
}

export function computeTotalDurationMins(items: BookingLineItem[]): number {
  return items.reduce((acc, item) => acc + item.durationMins, 0);
}
