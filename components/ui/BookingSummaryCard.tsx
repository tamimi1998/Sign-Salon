"use client";

import type { BookingLineItem } from "@/lib/booking-types";
import type { Messages } from "@/lib/i18n";

type BookingSummaryCardProps = {
  items: BookingLineItem[];
  totalDurationMins: number;
  totalPriceText: string;
  messages: Messages;
  onRemoveItem: (id: string) => void;
};

export function BookingSummaryCard({
  items,
  totalDurationMins,
  totalPriceText,
  messages,
  onRemoveItem,
}: BookingSummaryCardProps) {
  return (
    <div className="booking-summary-card luxury-card">
      <p className="booking-selected">
        {messages.booking.selected}: {items.length}
      </p>
      {items.length === 0 ? (
        <p>{messages.booking.emptyCart}</p>
      ) : (
        <ul className="booking-summary-list">
          {items.map((item) => (
            <li key={item.id}>
              <span>
                {item.serviceName} / {typeof item.price === "number" ? `${item.price} KD` : item.price}
              </span>
              <button type="button" className="secondary-button" onClick={() => onRemoveItem(item.id)}>
                {messages.booking.remove}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p>
        {messages.booking.totalDuration}: {totalDurationMins} min
      </p>
      <p>
        {messages.booking.totalPrice}: {totalPriceText}
      </p>
    </div>
  );
}
