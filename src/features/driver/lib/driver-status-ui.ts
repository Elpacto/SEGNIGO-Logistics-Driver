import type { LogisticsParcelStatus } from './parcel-state-machine';

/** Driver-facing label for each logistics status (M7 §5). */
export const DRIVER_STATUS_LABEL: Record<LogisticsParcelStatus, string> = {
  pending: 'Pending',
  'pickup-assigned': 'Pickup assigned',
  're-schedule-pickup': 'Pickup rescheduled',
  'received-by-pickup-man': 'Picked up',
  received: 'At hub',
  'transferred-to-branch': 'In transfer',
  'transferred-received-by-branch': 'At branch',
  'delivery-assigned': 'Deliver',
  're-schedule-delivery': 'Delivery rescheduled',
  'returned-to-warehouse': 'Returned',
  'return-assigned-to-merchant': 'Return to merchant',
  'partially-delivered': 'Partial delivery',
  delivered: 'Delivered',
  'delivered-and-verified': 'Verified',
  'returned-to-merchant': 'Returned to merchant',
  're-request': 'Re-requested',
  cancel: 'Cancelled',
  deleted: 'Deleted',
};

/** Tailwind status bar color token per status. */
export const DRIVER_STATUS_BAR: Record<LogisticsParcelStatus, string> = {
  pending: 'bg-status-neutral',
  'pickup-assigned': 'bg-status-info',
  're-schedule-pickup': 'bg-status-warning',
  'received-by-pickup-man': 'bg-status-info',
  received: 'bg-status-neutral',
  'transferred-to-branch': 'bg-status-neutral',
  'transferred-received-by-branch': 'bg-status-neutral',
  'delivery-assigned': 'bg-status-warning',
  're-schedule-delivery': 'bg-status-warning',
  'returned-to-warehouse': 'bg-status-negative',
  'return-assigned-to-merchant': 'bg-status-neutral',
  'partially-delivered': 'bg-status-warning',
  delivered: 'bg-status-positive',
  'delivered-and-verified': 'bg-status-positive',
  'returned-to-merchant': 'bg-status-neutral',
  're-request': 'bg-status-info',
  cancel: 'bg-status-neutral',
  deleted: 'bg-status-neutral',
};

export type DriverAction =
  | 'pickup'
  | 'pickup-fail'
  | 'deliver'
  | 'deliver-partial'
  | 'deliver-fail'
  | 'view';

/** Primary driver action for a stop based on logistics status. */
export function driverActionForStatus(status: string): DriverAction | null {
  switch (status) {
    case 'pickup-assigned':
    case 're-schedule-pickup':
      return 'pickup';
    case 'delivery-assigned':
    case 're-schedule-delivery':
      return 'deliver';
    case 'partially-delivered':
      return 'deliver';
    case 'delivered':
    case 'delivered-and-verified':
    case 'returned-to-warehouse':
    case 'returned-to-merchant':
    case 'cancel':
    case 'deleted':
      return null;
    default:
      return 'view';
  }
}

export const DRIVER_ACTION_LABEL: Record<DriverAction, string> = {
  pickup: 'Confirm pickup',
  'pickup-fail': "Couldn't pick up",
  deliver: 'Mark delivered',
  'deliver-partial': 'Partial delivery',
  'deliver-fail': "Couldn't deliver",
  view: 'View details',
};

/** Queue filter chips mapped to logistics statuses. */
export type QueueFilter = 'all' | 'pickup' | 'delivery' | 'done' | 'failed';

export const QUEUE_FILTERS: { id: QueueFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pickup', label: 'Pickup' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'done', label: 'Done' },
  { id: 'failed', label: 'Failed' },
];

const PICKUP_STATUSES = new Set<LogisticsParcelStatus>([
  'pickup-assigned',
  're-schedule-pickup',
]);

const DELIVERY_STATUSES = new Set<LogisticsParcelStatus>([
  'delivery-assigned',
  're-schedule-delivery',
  'received-by-pickup-man',
  'received',
  'transferred-to-branch',
  'transferred-received-by-branch',
  'partially-delivered',
  'delivered',
]);

const DONE_STATUSES = new Set<LogisticsParcelStatus>(['delivered-and-verified']);

const FAILED_STATUSES = new Set<LogisticsParcelStatus>([
  'returned-to-warehouse',
  'return-assigned-to-merchant',
  'returned-to-merchant',
]);

export function matchesQueueFilter(status: string, filter: QueueFilter): boolean {
  if (filter === 'all') return true;
  if (!isLogisticsStatus(status)) return false;
  if (filter === 'pickup') return PICKUP_STATUSES.has(status);
  if (filter === 'delivery') return DELIVERY_STATUSES.has(status);
  if (filter === 'done') return DONE_STATUSES.has(status);
  if (filter === 'failed') return FAILED_STATUSES.has(status);
  return true;
}

function isLogisticsStatus(s: string): s is LogisticsParcelStatus {
  return s in DRIVER_STATUS_LABEL;
}
