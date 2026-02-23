import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import {
  computeAvailability,
  createBooking,
} from "@/lib/booking-store";
import type { BookingLineItem } from "@/lib/booking-types";
import { computeTotalDurationMins } from "@/lib/booking-utils";
import { config } from "@/lib/config";
import { resolveServiceById } from "@/lib/service-catalog";

type BookRequest = {
  locale?: "en" | "ar";
  name?: string;
  phone?: string;
  items?: Array<{ serviceId?: string }>;
  startISO?: string;
  isRamadan?: boolean;
};

function isValidLocale(value: unknown): value is "en" | "ar" {
  return value === "en" || value === "ar";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BookRequest;

    if (!isValidLocale(body.locale)) {
      return NextResponse.json({ error: "Locale is required." }, { status: 400 });
    }

    if (!body.name?.trim() || !body.phone?.trim()) {
      return NextResponse.json(
        { error: "Name and phone are required." },
        { status: 400 },
      );
    }

    if (!body.items?.length || !body.startISO) {
      return NextResponse.json(
        { error: "Services and appointment start time are required." },
        { status: 400 },
      );
    }

    const items: BookingLineItem[] = [];
    for (const raw of body.items) {
      const serviceId = raw.serviceId?.trim();
      if (!serviceId) {
        return NextResponse.json(
          { error: "Each selected item must include a service ID." },
          { status: 400 },
        );
      }

      const resolved = resolveServiceById(serviceId);
      if (!resolved) {
        return NextResponse.json(
          { error: `Unknown service: ${serviceId}` },
          { status: 400 },
        );
      }

      items.push({
        id: randomUUID(),
        serviceId: resolved.serviceId,
        category: resolved.category,
        serviceName: resolved.serviceName,
        price: resolved.price,
        durationMins: resolved.durationMins,
      });
    }

    const totalDurationMins = computeTotalDurationMins(items);
    const requestedDate = body.startISO.slice(0, 10);
    const availableSlots = computeAvailability({
      date: requestedDate,
      totalDurationMins,
      isRamadan: body.isRamadan ?? config.isRamadan,
    });

    if (!availableSlots.includes(body.startISO)) {
      return NextResponse.json(
        { error: "Selected appointment window is no longer available." },
        { status: 409 },
      );
    }

    const booking = createBooking({
      locale: body.locale,
      name: body.name.trim(),
      phone: body.phone.trim(),
      items,
      startISO: body.startISO,
    });

    return NextResponse.json({
      bookingId: booking.id,
      manageToken: booking.manageToken,
      manageUrl: `/manage/${booking.id}?token=${booking.manageToken}`,
      summary: {
        items: booking.items,
        totalDurationMins: booking.totalDurationMins,
        totalPriceText: booking.totalPriceText,
        startISO: booking.startISO,
        endISO: booking.endISO,
      },
      confirmation:
        body.locale === "ar"
          ? "تم حجز موعدك. نتطلع لاستقبالك."
          : "Your appointment is reserved. We look forward to welcoming you.",
    });
  } catch {
    return NextResponse.json({ error: "Booking failed." }, { status: 500 });
  }
}
