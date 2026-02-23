import { NextResponse } from "next/server";
import {
  cancelBooking,
  getBookingById,
  verifyManageToken,
} from "@/lib/booking-store";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type CancelRequest = {
  token?: string;
};

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const booking = getBookingById(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const body = (await request.json()) as CancelRequest;
  if (!verifyManageToken(booking, body.token)) {
    return NextResponse.json({ error: "Invalid manage token." }, { status: 401 });
  }

  const cancelled = cancelBooking(id);
  if (!cancelled) {
    return NextResponse.json({ error: "Unable to cancel booking." }, { status: 500 });
  }

  return NextResponse.json({ booking: cancelled });
}
