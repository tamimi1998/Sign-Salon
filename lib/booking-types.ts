export type BookingLineItem = {
  id: string;
  serviceId: string;
  category: string;
  serviceName: string;
  price: number | string;
  durationMins: number;
};

export type BookingStatus = "confirmed" | "cancelled";

export type Booking = {
  id: string;
  manageToken: string;
  locale: "en" | "ar";
  name: string;
  phone: string;
  items: BookingLineItem[];
  totalPriceText: string;
  totalDurationMins: number;
  startISO: string;
  endISO: string;
  status: BookingStatus;
  createdAtISO: string;
  updatedAtISO: string;
};
