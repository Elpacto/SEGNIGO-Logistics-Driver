/** Logistics JWT claims from `/api/v10/auth/login` and `/api/logistics/auth/otp/verify`. */
export interface LogisticsUserClaims {
  sub: string;
  name?: string;
  type: string;
  role: string | null;
  permissions: string[];
  branchId?: string | null;
  partnerId?: string | null;
  epoch: number;
}

export interface LogisticsLoginResult {
  token: string;
  user: LogisticsUserClaims;
}

export interface DriverParcelListItem {
  id: string;
  tracking_number: string;
  status: string;
  customer_name: string | null;
  customer_phone: string | null;
  customer_address: string | null;
  cod_amount: string;
}

export interface DriverParcelItem {
  id: string;
  product_name: string;
  quantity: number;
  unit_price: string;
}

export interface DriverParcelDetail extends DriverParcelListItem {
  pickup_address: string | null;
  pickup_area: string | null;
  dropoff_area: string | null;
  note: string | null;
  items: DriverParcelItem[];
  currency: string;
}

export interface DriverCashSummary {
  cash_on_hand: string;
  delivered_today: number;
  failed_today: number;
  assigned_count: number;
  currency: string;
}

export interface DriverRemittanceParcel {
  id: string;
  tracking_number: string;
  customer_name: string | null;
  cash_collected: string;
  delivered_at: string;
}

export interface DeliverParcelPayload {
  otp?: string;
  cashCollected?: number;
  idempotencyKey: string;
}

export interface PartialDeliverPayload {
  items: Array<{ itemId: string; quantityDelivered: number }>;
  cashCollected: number;
  idempotencyKey: string;
}

export interface PickupFailPayload {
  reasonCode: string;
  idempotencyKey: string;
}

export interface FailDeliveryPayload {
  reasonCode: string;
  idempotencyKey: string;
}

export interface PodPayload {
  photoBase64?: string;
  signatureBase64?: string;
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  geoUnavailable?: boolean;
  idempotencyKey: string;
}

export const PICKUP_FAIL_REASONS = [
  { code: 'not_home', label: 'Customer not available' },
  { code: 'wrong_address', label: 'Wrong address' },
  { code: 'refused', label: 'Customer refused' },
  { code: 'damaged', label: 'Parcel damaged' },
  { code: 'other', label: 'Other' },
] as const;

export const DELIVERY_FAIL_REASONS = [
  { code: 'not_home', label: 'Customer not available' },
  { code: 'wrong_address', label: 'Wrong address' },
  { code: 'refused', label: 'Customer refused COD' },
  { code: 'otp_failed', label: 'OTP not received' },
  { code: 'other', label: 'Other' },
] as const;

export type PickupFailReasonCode = (typeof PICKUP_FAIL_REASONS)[number]['code'];
export type DeliveryFailReasonCode = (typeof DELIVERY_FAIL_REASONS)[number]['code'];
