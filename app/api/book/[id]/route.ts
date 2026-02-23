import { NextResponse } from "next/server";
import { getBookingById, verifyManageToken } from "@/lib/booking-store";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const booking = getBookingById(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const token = new URL(request.url).searchParams.get("token");
  if (!verifyManageToken(booking, token)) {
    return NextResponse.json({ error: "Invalid manage token." }, { status: 401 });
  }

  return NextResponse.json({ booking });
}
