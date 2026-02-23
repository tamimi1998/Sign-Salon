"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { BookingSummaryCard } from "@/components/ui/BookingSummaryCard";
import { SectionShell } from "@/components/ui/SectionShell";
import { ServicePickerModal } from "@/components/ui/ServicePickerModal";
import { config } from "@/lib/config";
import { DEFAULT_DURATION_MINUTES, DURATIONS } from "@/lib/durations";
import type { BookingLineItem } from "@/lib/booking-types";
import { computeTotalDurationMins, computeTotalPriceText } from "@/lib/booking-utils";
import type { Locale, Messages } from "@/lib/i18n";
import type { ServiceCategory } from "@/lib/services";

type BookingSeed = {
  serviceId: string;
  category: string;
  serviceName: string;
  price: number | string;
} | null;

type BookingProps = {
  locale: Locale;
  messages: Messages;
  categories: ServiceCategory[];
  seed: BookingSeed;
  onSeedConsumed: () => void;
  titleShimmer: boolean;
};

type SlotResponse = {
  slots: string[];
  totalDurationMins: number;
};

type BookResponse = {
  confirmation?: string;
  error?: string;
  manageUrl?: string;
};

export function Booking({
  locale,
  messages,
  categories,
  seed,
  onSeedConsumed,
  titleShimmer,
}: BookingProps) {
  const [items, setItems] = useState<BookingLineItem[]>([]);
  const [servicePickerOpen, setServicePickerOpen] = useState(false);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [manageUrl, setManageUrl] = useState("");
  const [totalDurationMins, setTotalDurationMins] = useState(DEFAULT_DURATION_MINUTES);

  useEffect(() => {
    if (!seed) return;
    setItems((current) => [
      ...current,
      {
        id: `${seed.serviceId}-${Date.now()}`,
        serviceId: seed.serviceId,
        category: seed.category,
        serviceName: seed.serviceName,
        price: seed.price,
        durationMins: DURATIONS[seed.serviceName] ?? DEFAULT_DURATION_MINUTES,
      },
    ]);
    onSeedConsumed();
  }, [seed, onSeedConsumed]);

  const serviceMap = useMemo(() => {
    const map = new Map<
      string,
      {
        serviceId: string;
        category: string;
        serviceName: string;
        price: number | string;
        durationMins: number;
      }
    >();
    for (const item of categories) {
      for (const sub of item.subcategories) {
        for (const serviceItem of sub.items) {
          map.set(serviceItem.id, {
            serviceId: serviceItem.id,
            category: item.category,
            serviceName: serviceItem.name,
            price: serviceItem.price,
            durationMins: DURATIONS[serviceItem.name] ?? DEFAULT_DURATION_MINUTES,
          });
        }
      }
    }
    return map;
  }, [categories]);

  const totalPriceText = useMemo(() => computeTotalPriceText(items), [items]);

  useEffect(() => {
    setTotalDurationMins(items.length ? computeTotalDurationMins(items) : DEFAULT_DURATION_MINUTES);
  }, [items]);

  useEffect(() => {
    if (!items.length || !date) return;
    let active = true;
    setLoadingSlots(true);
    setSelectedSlot("");

    fetch("/api/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date,
        totalDurationMins,
        isRamadan: config.isRamadan,
      }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("availability");
        return (await res.json()) as SlotResponse;
      })
      .then((data) => {
        if (!active) return;
        setSlots(data.slots);
        setTotalDurationMins(data.totalDurationMins);
      })
      .catch(() => {
        if (!active) return;
        setSlots([]);
      })
      .finally(() => {
        if (active) {
          setLoadingSlots(false);
        }
      });

    return () => {
      active = false;
    };
  }, [items, date, totalDurationMins]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setStatus("idle");
    setMessage("");

    if (!items.length) {
      setStatus("error");
      setMessage(messages.booking.error);
      return;
    }

    try {
      const response = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          name,
          phone,
          items: items.map((item) => ({
            serviceId: item.serviceId,
          })),
          startISO: selectedSlot,
          isRamadan: config.isRamadan,
        }),
      });

      const result = (await response.json()) as BookResponse;
      if (!response.ok) {
        throw new Error(result.error || "booking");
      }

      setStatus("success");
      setMessage(result.confirmation || messages.booking.success);
      setManageUrl(result.manageUrl ?? "");
      setName("");
      setPhone("");
      setDate("");
      setSlots([]);
      setSelectedSlot("");
      setItems([]);
    } catch {
      setStatus("error");
      setMessage(messages.booking.error);
    }
  };

  const addSelectedService = (serviceId: string) => {
    const mapped = serviceMap.get(serviceId);
    if (!mapped) return;

    setItems((current) => [
      ...current,
      {
        id: `${mapped.serviceId}-${Date.now()}`,
        serviceId: mapped.serviceId,
        category: mapped.category,
        serviceName: mapped.serviceName,
        price: mapped.price,
        durationMins: mapped.durationMins,
      },
    ]);
    setDate("");
    setSlots([]);
    setSelectedSlot("");
  };

  return (
    <SectionShell
      id="booking"
      title={messages.booking.title}
      titleShimmer={titleShimmer}
      eyebrow={messages.brand}
    >
      <Reveal delay={0.06}>
        <form className="booking-card luxury-card reveal-text delay-1" onSubmit={onSubmit}>
          <button type="button" className="primary-button shimmer-gold" onClick={() => setServicePickerOpen(true)}>
            {messages.booking.addAnother}
          </button>
          <BookingSummaryCard
            items={items}
            totalDurationMins={totalDurationMins}
            totalPriceText={totalPriceText}
            messages={messages}
            onRemoveItem={(id) =>
              setItems((current) => current.filter((entry) => entry.id !== id))
            }
          />

          <label>
            <span>{messages.booking.stepDate}</span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              min={new Date().toISOString().slice(0, 10)}
              required
              disabled={!items.length}
            />
          </label>

          <fieldset>
            <legend>{messages.booking.stepTime}</legend>
            {loadingSlots ? <p>{messages.booking.loadingSlots}</p> : null}
            {!loadingSlots && date && items.length > 0 && slots.length === 0 ? (
              <p>{messages.booking.emptySlots}</p>
            ) : null}
            <div className="slots-grid">
              {slots.map((slot) => {
                const label = new Date(slot).toLocaleTimeString(
                  locale === "ar" ? "ar-KW" : "en-US",
                  {
                    hour: "2-digit",
                    minute: "2-digit",
                  },
                );
                const checked = selectedSlot === slot;
                return (
                  <label key={slot} className={`slot ${checked ? "active" : ""}`}>
                    <input
                      type="radio"
                      name="slot"
                      value={slot}
                      checked={checked}
                      onChange={() => setSelectedSlot(slot)}
                      required
                    />
                    {label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label>
            <span>{messages.booking.name}</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>

          <label>
            <span>{messages.booking.phone}</span>
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
          </label>

          <button type="submit" className="primary-button shimmer-gold reveal-action delay-2">
            {messages.booking.confirm}
          </button>

          {message ? <p className={`status ${status}`}>{message}</p> : null}
          {manageUrl ? (
            <a className="secondary-button" href={manageUrl}>
              {messages.booking.manage}
            </a>
          ) : null}
        </form>
      </Reveal>
      <ServicePickerModal
        open={servicePickerOpen}
        onClose={() => setServicePickerOpen(false)}
        categories={categories}
        messages={messages}
        onAddService={(input) => addSelectedService(input.serviceId)}
      />
    </SectionShell>
  );
}
