import type { OrderItem } from "@prisma/client";

export type TrackOrderItem = {
  name: string;
  quantity: number;
  price: number;
  image?: string | null;
};

export type TrackOrderPayload = {
  id: string;
  orderNumber?: string;
  paymentStatus: string;
  orderStatus: string;
  totalAmount: number;
  createdAt: string;
  shiprocketOrderId?: string;
  shipmentId?: string;
  awb?: string;
  trackingUrl?: string;
  razorpayPaymentId?: string;
  items: TrackOrderItem[];
  shipping?: {
    fullName?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  };
};

export type TrackMapPoint = {
  lat: number;
  lng: number;
  label: string;
  kind: "origin" | "checkpoint" | "destination" | "current";
};

export type TrackMapRoute = {
  polyline: Array<[number, number]>;
  currentIndex: number;
  center: { lat: number; lng: number };
  zoom: number;
  points: TrackMapPoint[];
};

export type TrackShiprocketPayload = {
  currentStatus?: string;
  statusCode?: number;
  etd?: string;
  trackUrl?: string;
  courierName?: string;
  origin?: string;
  destination?: string;
  pickupDate?: string;
  deliveredDate?: string;
  lastLocation?: string;
  mapRoute?: TrackMapRoute;
  activities: Array<{
    date: string;
    activity: string;
    location: string;
    status: string;
  }>;
};

export type TrackOrderSuccess = {
  ok: true;
  order: TrackOrderPayload;
  shiprocket?: TrackShiprocketPayload;
};

export function mapOrderItems(items: OrderItem[]): TrackOrderItem[] {
  return items.map((i) => ({
    name: i.name,
    quantity: i.quantity,
    price: i.price,
    image: i.image,
  }));
}
