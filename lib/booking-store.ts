import { randomBytes, randomUUID } from "node:crypto";
import { config, getWorkingHours, type HourWindow } from "@/lib/config";
import type { Booking, BookingLineItem } from "@/lib/booking-types";
import { computeTotalDurationMins, computeTotalPriceText } from "@/lib/booking-utils";

type SlotCheckInput = {
  date: string;
  totalDurationMins: number;
  isRamadan: boolean;
  bufferMins?: number;
  excludeBookingId?: string;
};

type CreateBookingInput = {
  locale: "en" | "ar";
  name: string;
  phone: string;
  items: BookingLineItem[];
  startISO: string;
};

type UpdateBookingInput = {
  items?: BookingLineItem[];
  startISO?: string;
};

const bookingStore: Booking[] = [];

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function toDate(date: string, minutesOfDay: number): Date {
  const dateObj = new Date(`${date}T00:00:00`);
  dateObj.setHours(Math.floor(minutesOfDay / 60), minutesOfDay % 60, 0, 0);
  return dateObj;
}

function overlaps(
  startA: number,
  endA: number,
  startB: number,
  endB: number,
): boolean {
  return startA < endB && endA > startB;
}

function getBookingsForDate(date: string): Booking[] {
  return bookingStore.filter(
    (item) => item.status === "confirmed" && item.startISO.startsWith(date),
  );
}

export function getAllBookings(): Booking[] {
  return [...bookingStore];
}

function calculateEndISO(startISO: string, totalDurationMins: number): string {
  const start = new Date(startISO);
  return new Date(start.getTime() + totalDurationMins * 60_000).toISOString();
}

export function computeAvailability({
  date,
  totalDurationMins,
  isRamadan,
  bufferMins,
  excludeBookingId,
}: SlotCheckInput) {
  const interval = config.booking.slotIntervalMinutes;
  const buffer = bufferMins ?? config.booking.bufferMinutes;
  const hours = getWorkingHours(isRamadan);
  const dayBookings = getBookingsForDate(date).filter((booking) =>
    excludeBookingId ? booking.id !== excludeBookingId : true,
  );
  const slots: string[] = [];

  const blocked = dayBookings.map((booking) => {
    const start = new Date(booking.startISO);
    const startMinutes = start.getHours() * 60 + start.getMinutes();
    return {
      start: startMinutes,
      end: startMinutes + booking.totalDurationMins + buffer,
    };
  });

  const collectSlotsInWindow = (window: HourWindow) => {
    const start = timeToMinutes(window.start);
    const end = timeToMinutes(window.end);

    // A booking block must fully fit inside a single working window.
    for (
      let candidate = start;
      candidate + totalDurationMins <= end;
      candidate += interval
    ) {
      const candidateEndWithBuffer = candidate + totalDurationMins + buffer;
      const isBlocked = blocked.some((b) =>
        overlaps(candidate, candidateEndWithBuffer, b.start, b.end),
      );

      if (!isBlocked) {
        slots.push(toDate(date, candidate).toISOString());
      }
    }
  };

  for (const window of hours) {
    collectSlotsInWindow(window);
  }

  return slots;
}

export function getBookingById(id: string): Booking | null {
  return bookingStore.find((booking) => booking.id === id) ?? null;
}

function buildToken() {
  return randomBytes(18).toString("hex");
}

export function createBooking(input: CreateBookingInput): Booking {
  const now = new Date().toISOString();
  const totalDurationMins = computeTotalDurationMins(input.items);
  const booking: Booking = {
    id: randomUUID(),
    manageToken: buildToken(),
    locale: input.locale,
    name: input.name,
    phone: input.phone,
    items: input.items,
    totalPriceText: computeTotalPriceText(input.items),
    totalDurationMins,
    startISO: input.startISO,
    endISO: calculateEndISO(input.startISO, totalDurationMins),
    status: "confirmed",
    createdAtISO: now,
    updatedAtISO: now,
  };

  bookingStore.push(booking);
  return booking;
}

export function cancelBooking(id: string): Booking | null {
  const booking = getBookingById(id);
  if (!booking) return null;
  booking.status = "cancelled";
  booking.updatedAtISO = new Date().toISOString();
  return booking;
}

export function updateBooking(id: string, input: UpdateBookingInput): Booking | null {
  const booking = getBookingById(id);
  if (!booking) return null;

  if (input.items) {
    booking.items = input.items;
    booking.totalDurationMins = computeTotalDurationMins(input.items);
    booking.totalPriceText = computeTotalPriceText(input.items);
  }
  if (input.startISO) {
    booking.startISO = input.startISO;
  }

  booking.endISO = calculateEndISO(booking.startISO, booking.totalDurationMins);
  booking.updatedAtISO = new Date().toISOString();
  return booking;
}

export function verifyManageToken(booking: Booking, token?: string | null) {
  return Boolean(token) && booking.manageToken === token;
}
