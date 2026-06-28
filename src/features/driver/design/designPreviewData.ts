import type { ParcelDetailView } from '../lib/adapters';

/** Static parcel for `/design/rider-*` dev previews only. */
export const DESIGN_PREVIEW_PARCEL: ParcelDetailView = {
  id: '00000000-0000-4000-8000-000000000001',
  trackingNumber: 'SGN-241009-001',
  status: 'assigned-to-delivery-man',
  recipientName: 'Adaeze Okafor',
  recipientPhone: '+2348035551234',
  address: '12 Adeniran Ogunsanya St, Surulere, Lagos',
  pickupArea: 'Ikeja',
  dropoffArea: 'Surulere',
  codAmount: 18500,
  currency: 'NGN',
  items: [
    { id: 'item-1', name: 'Wireless earbuds', quantity: 1, unitPrice: 18500 },
  ],
  note: 'Call before arrival',
};
