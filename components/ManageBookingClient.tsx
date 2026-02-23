"use client";

import { useEffect, useMemo, useState } from "react";
import { DEFAULT_DURATION_MINUTES, DURATIONS } from "@/lib/durations";
import { SERVICES } from "@/lib/services";
import { computeTotalDurationMins, computeTotalPriceText } from "@/lib/booking-utils";
import type { Booking, BookingLineItem } from "@/lib/booking-types";

type ManageBookingClientProps = {
  bookingId: string;
  token: string;
};

type AvailabilityResponse = {
  slots: string[];
  totalDurationMins: number;
};

type LocaleText = {
  title: string;
  invalid: string;
  loading: string;
  status: string;
  services: string;
  date: string;
  slots: string;
  save: string;
  cancel: string;
  add: string;
  remove: string;
  noSlots: string;
};

function getText(locale: "en" | "ar"): LocaleText {
  if (locale === "ar") {
    return {
      title: "إدارة الحجز",
      invalid: "الرابط غير صالح أو منتهي.",
      loading: "جاري تحميل الحجز...",
      status: "الحالة",
      services: "الخدمات",
      date: "التاريخ",
      slots: "المواعيد",
      save: "حفظ التعديلات",
      cancel: "إلغاء الحجز",
      add: "إضافة خدمة",
      remove: "إزالة",
      noSlots: "لا توجد مواعيد متاحة لهذا اليوم.",
    };
  }

  return {
    title: "Manage Booking",
    invalid: "This manage link is invalid or expired.",
    loading: "Loading booking...",
    status: "Status",
    services: "Services",
    date: "Date",
    slots: "Slots",
    save: "Save Changes",
    cancel: "Cancel Booking",
    add: "Add Service",
    remove: "Remove",
    noSlots: "No slots available for this date.",
  };
}

export function ManageBookingClient({ bookingId, token }: ManageBookingClientProps) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [category, setCategory] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [items, setItems] = useState<BookingLineItem[]>([]);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedStartISO, setSelectedStartISO] = useState("");
  const [slotLoading, setSlotLoading] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await fetch(`/api/book/${bookingId}?token=${encodeURIComponent(token)}`);
        const data = (await response.json()) as { booking?: Booking; error?: string };
        if (!response.ok || !data.booking) {
          throw new Error(data.error || "invalid");
        }
        if (!active) return;
        setBooking(data.booking);
        setItems(data.booking.items);
        setSelectedStartISO(data.booking.startISO);
        setDate(data.booking.startISO.slice(0, 10));
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "invalid");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [bookingId, token]);

  const text = getText(booking?.locale ?? "en");
  const totalDurationMins = useMemo(
    () => (items.length ? computeTotalDurationMins(items) : DEFAULT_DURATION_MINUTES),
    [items],
  );
  const totalPriceText = useMemo(() => computeTotalPriceText(items), [items]);

  const categoryServices = useMemo(() => {
    const selected = SERVICES.find((entry) => entry.category === category);
    if (!selected) return [];
    return selected.subcategories.flatMap((sub) => sub.items);
  }, [category]);

  useEffect(() => {
    if (!date || !items.length) return;
    let active = true;
    setSlotLoading(true);
    fetch("/api/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, totalDurationMins }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("slots");
        return (await res.json()) as AvailabilityResponse;
      })
      .then((data) => {
        if (!active) return;
        setSlots(data.slots);
      })
      .catch(() => {
        if (!active) return;
        setSlots([]);
      })
      .finally(() => {
        if (active) setSlotLoading(false);
      });

    return () => {
      active = false;
    };
  }, [date, items, totalDurationMins]);

  const addService = () => {
    if (!serviceName || !category) return;
    const selectedService = categoryServices.find((entry) => entry.id === serviceName);
    if (!selectedService) return;

    setItems((current) => [
      ...current,
      {
        id: `${selectedService.id}-${Date.now()}`,
        serviceId: selectedService.id,
        category,
        serviceName: selectedService.name,
        price: selectedService.price,
        durationMins: DURATIONS[selectedService.name] ?? DEFAULT_DURATION_MINUTES,
      },
    ]);
    setServiceName("");
  };

  const saveChanges = async () => {
    if (!booking) return;
    setFeedback("");
    const response = await fetch(`/api/book/${booking.id}/update`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        items: items.map((item) => ({
          serviceId: item.serviceId,
        })),
        startISO: selectedStartISO,
      }),
    });

    const result = (await response.json()) as {
      booking?: Booking;
      error?: string;
      requiresReschedule?: boolean;
    };

    if (!response.ok) {
      setFeedback(result.error || "Unable to update booking.");
      return;
    }

    if (result.booking) {
      setBooking(result.booking);
      setFeedback("Saved.");
    }
  };

  const cancelBooking = async () => {
    if (!booking) return;
    const response = await fetch(`/api/book/${booking.id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const result = (await response.json()) as { booking?: Booking; error?: string };
    if (!response.ok || !result.booking) {
      setFeedback(result.error || "Unable to cancel booking.");
      return;
    }
    setBooking(result.booking);
    setFeedback("Cancelled.");
  };

  if (loading) {
    return <main className="manage-page"><p>{text.loading}</p></main>;
  }

  if (!booking || error) {
    return <main className="manage-page"><p>{text.invalid}</p></main>;
  }

  return (
    <main className={`manage-page ${booking.locale === "ar" ? "rtl" : ""}`}>
      <section className="glass-panel manage-card">
        <h1>{text.title}</h1>
        <p>
          {text.status}: {booking.status}
        </p>
        <p>{booking.name} / {booking.phone}</p>
        <p>{totalPriceText} / {totalDurationMins} min</p>

        <label>
          <span>{text.services}</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="" />
            {SERVICES.map((entry) => (
              <option key={entry.category} value={entry.category}>
                {entry.category}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>{text.services}</span>
          <select
            value={serviceName}
            onChange={(event) => setServiceName(event.target.value)}
            disabled={!category}
          >
            <option value="" />
            {categoryServices.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn-secondary" onClick={addService}>
          {text.add}
        </button>

        <ul className="manage-list">
          {items.map((item) => (
            <li key={item.id}>
              <span>{item.serviceName}</span>
              <button
                type="button"
                onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}
              >
                {text.remove}
              </button>
            </li>
          ))}
        </ul>

        <label>
          <span>{text.date}</span>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            min={new Date().toISOString().slice(0, 10)}
          />
        </label>

        <fieldset>
          <legend>{text.slots}</legend>
          {slotLoading ? <p>...</p> : null}
          {!slotLoading && date && slots.length === 0 ? <p>{text.noSlots}</p> : null}
          <div className="slots-grid">
            {slots.map((slot) => (
              <label key={slot} className={`slot ${selectedStartISO === slot ? "active" : ""}`}>
                <input
                  type="radio"
                  name="manage-slot"
                  value={slot}
                  checked={selectedStartISO === slot}
                  onChange={() => setSelectedStartISO(slot)}
                />
                {new Date(slot).toLocaleTimeString(booking.locale === "ar" ? "ar-KW" : "en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="manage-actions">
          <button type="button" className="btn btn-primary" onClick={saveChanges}>
            {text.save}
          </button>
          <button type="button" className="btn btn-secondary" onClick={cancelBooking}>
            {text.cancel}
          </button>
        </div>
        {feedback ? <p className="status">{feedback}</p> : null}
      </section>
    </main>
  );
}
