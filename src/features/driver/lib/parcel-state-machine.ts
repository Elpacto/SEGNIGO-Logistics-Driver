/**
 * Frontend mirror of the backend parcel state machine — keep in lockstep with
 * apps/api/src/integrations/segnigo/rbac/logistics-rbac.constants.ts
 */

export const LOGISTICS_PARCEL_STATUSES = [
  'pending',
  'pickup-assigned',
  're-schedule-pickup',
  'received-by-pickup-man',
  'received',
  'transferred-to-branch',
  'transferred-received-by-branch',
  'delivery-assigned',
  're-schedule-delivery',
  'returned-to-warehouse',
  'return-assigned-to-merchant',
  'partially-delivered',
  'delivered',
  'delivered-and-verified',
  'returned-to-merchant',
  're-request',
  'cancel',
  'deleted',
] as const;

export type LogisticsParcelStatus = (typeof LOGISTICS_PARCEL_STATUSES)[number];

export const TERMINAL_PARCEL_STATUSES: ReadonlySet<LogisticsParcelStatus> = new Set([
  'delivered-and-verified',
  'returned-to-merchant',
  'cancel',
  'deleted',
]);

export const PARCEL_TRANSITIONS: Record<LogisticsParcelStatus, readonly LogisticsParcelStatus[]> = {
  pending: ['pickup-assigned', 'cancel', 'deleted'],
  'pickup-assigned': ['re-schedule-pickup', 'received-by-pickup-man', 'cancel'],
  're-schedule-pickup': ['pickup-assigned', 'received-by-pickup-man', 'cancel'],
  'received-by-pickup-man': ['received', 'cancel'],
  received: ['transferred-to-branch', 'delivery-assigned', 'cancel'],
  'transferred-to-branch': ['transferred-received-by-branch'],
  'transferred-received-by-branch': ['delivery-assigned', 'transferred-to-branch'],
  'delivery-assigned': [
    're-schedule-delivery',
    'delivered',
    'partially-delivered',
    'returned-to-warehouse',
  ],
  're-schedule-delivery': [
    'delivery-assigned',
    'delivered',
    'partially-delivered',
    'returned-to-warehouse',
  ],
  'returned-to-warehouse': ['re-request', 'return-assigned-to-merchant', 'delivery-assigned'],
  'return-assigned-to-merchant': ['returned-to-merchant'],
  'partially-delivered': ['delivered', 'returned-to-warehouse', 'delivered-and-verified'],
  delivered: ['delivered-and-verified', 'returned-to-warehouse'],
  'delivered-and-verified': [],
  'returned-to-merchant': [],
  're-request': ['delivery-assigned'],
  cancel: [],
  deleted: [],
};

export function isValidParcelStatus(value: string): value is LogisticsParcelStatus {
  return (LOGISTICS_PARCEL_STATUSES as readonly string[]).includes(value);
}

export function nextStatesFor(from: string): readonly LogisticsParcelStatus[] {
  if (!isValidParcelStatus(from)) return [];
  if (TERMINAL_PARCEL_STATUSES.has(from)) return [];
  return PARCEL_TRANSITIONS[from];
}
