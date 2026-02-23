import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { DEFAULT_DURATION_MINUTES, DURATIONS } from "@/lib/durations";
import { computeAvailability } from "@/lib/booking-store";

type AvailabilityRequest = {
  date?: string;
  totalDurationMins?: number;
  bufferMins?: number;
  isRamadan?: boolean;
  // Backward-compatible optional fields
  service?: string;
  duration?: number;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AvailabilityRequest;
    const date = body.date;
    const service = body.service?.trim();

    if (!date) {
      return NextResponse.json(
        { error: "Date is required." },
        { status: 400 },
      );
    }

    const totalDurationMins =
      body.totalDurationMins ??
      body.duration ??
      (service ? DURATIONS[service] : undefined) ??
      DEFAULT_DURATION_MINUTES;
    const isRamadan = body.isRamadan ?? config.isRamadan;

    // Split-window support:
    // - Normal mode resolves to one window: 10:00 -> 21:00
    // - Ramadan mode resolves to two windows: 12:00 -> 17:00 and 19:00 -> 22:30
    //
    // The slot engine loops through every active window, creates 30-minute start
    // candidates, and only returns candidates where the full block
    // (totalDurationMins + bufferMins) fits inside a single window.
    // This ensures Ramadan split shifts never allow a booking to cross the break.
    //
    // It also removes any slot that overlaps existing confirmed bookings.
    const slots = computeAvailability({
      date,
      totalDurationMins,
      bufferMins: body.bufferMins,
      isRamadan,
    });

    return NextResponse.json({ slots, totalDurationMins });
  } catch {
    return NextResponse.json(
      { error: "Unable to compute availability." },
      { status: 500 },
    );
  }
}
