import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import {
  computeAvailability,
  getBookingById,
  updateBooking,
  verifyManageToken,
} from "@/lib/booking-store";
import type { BookingLineItem } from "@/lib/booking-types";
import { computeTotalDurationMins } from "@/lib/booking-utils";
import { resolveServiceById } from "@/lib/service-catalog";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type UpdateRequest = {
  token?: string;
  items?: Array<{ serviceId?: string }>;
  startISO?: string;
  isRamadan?: boolean;
};

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const existing = getBookingById(id);
  if (!existing) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const body = (await request.json()) as UpdateRequest;
  if (!verifyManageToken(existing, body.token)) {
    return NextResponse.json({ error: "Invalid manage token." }, { status: 401 });
  }

  let nextItems: BookingLineItem[] | undefined;
  if (body.items) {
    nextItems = [];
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
      nextItems.push({
        id: randomUUID(),
        serviceId: resolved.serviceId,
        category: resolved.category,
        serviceName: resolved.serviceName,
        price: resolved.price,
        durationMins: resolved.durationMins,
      });
    }
  }

  const nextStartISO = body.startISO ?? existing.startISO;
  const duration = nextItems
    ? computeTotalDurationMins(nextItems)
    : existing.totalDurationMins;
  const requestedDate = nextStartISO.slice(0, 10);
  const slots = computeAvailability({
    date: requestedDate,
    totalDurationMins: duration,
    isRamadan: body.isRamadan ?? config.isRamadan,
    excludeBookingId: existing.id,
  });

  if (!slots.includes(nextStartISO)) {
    return NextResponse.json(
      {
        error: "Current time no longer fits. Please reschedule.",
        requiresReschedule: true,
      },
      { status: 409 },
    );
  }

  const updated = updateBooking(id, {
    items: nextItems,
    startISO: nextStartISO,
  });

  if (!updated) {
    return NextResponse.json({ error: "Unable to update booking." }, { status: 500 });
  }

  return NextResponse.json({ booking: updated });
}
