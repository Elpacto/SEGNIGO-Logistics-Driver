import type { LogisticsParcelStatus } from './parcel-state-machine';
import type { DriverParcelDetail, DriverParcelListItem } from '../api/types';

export interface QueueParcelView {
  id: string;
  trackingNumber: string;
  status: LogisticsParcelStatus | string;
  recipientName: string;
  pickupArea: string;
  dropoffArea: string;
  codAmount: number;
  itemCount: number;
  customerPhone: string | null;
}

export interface ParcelDetailView {
  id: string;
  trackingNumber: string;
  status: LogisticsParcelStatus | string;
  recipientName: string;
  recipientPhone: string;
  address: string;
  pickupArea: string;
  dropoffArea: string;
  codAmount: number;
  currency: string;
  items: Array<{ id: string; name: string; quantity: number; unitPrice: number }>;
  note?: string;
}

function areaFromAddress(address: string | null | undefined): string {
  if (!address) return '—';
  const parts = address.split(',').map((p) => p.trim()).filter(Boolean);
  return parts[parts.length - 1] ?? address.slice(0, 32);
}

export function mapListItemToQueueParcel(p: DriverParcelListItem): QueueParcelView {
  return {
    id: p.id,
    trackingNumber: p.tracking_number,
    status: p.status,
    recipientName: p.customer_name ?? 'Customer',
    pickupArea: areaFromAddress(p.customer_address),
    dropoffArea: areaFromAddress(p.customer_address),
    codAmount: Number.parseFloat(p.cod_amount) || 0,
    itemCount: 1,
    customerPhone: p.customer_phone,
  };
}

export function mapDetailToView(p: DriverParcelDetail): ParcelDetailView {
  return {
    id: p.id,
    trackingNumber: p.tracking_number,
    status: p.status,
    recipientName: p.customer_name ?? 'Customer',
    recipientPhone: p.customer_phone ?? '',
    address: p.customer_address ?? '',
    pickupArea: p.pickup_area ?? areaFromAddress(p.pickup_address ?? p.customer_address),
    dropoffArea: p.dropoff_area ?? areaFromAddress(p.customer_address),
    codAmount: Number.parseFloat(p.cod_amount) || 0,
    currency: p.currency ?? 'NGN',
    items: (p.items ?? []).map((item) => ({
      id: item.id,
      name: item.product_name,
      quantity: item.quantity,
      unitPrice: Number.parseFloat(item.unit_price) || 0,
    })),
    note: p.note ?? undefined,
  };
}
