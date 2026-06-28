import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { formatInTimeZone } from 'date-fns-tz';

import { useTodayRemittance } from '@/features/driver/api/queries';
import { useDriverAuth } from '@/features/driver/context/DriverAuthContext';
import { driverDisplayName } from '@/features/driver/lib/driver-display-name';
import { EndOfShift } from '@/features/driver/screens/EndOfShift';

const LOGISTICS_OPS_TZ = 'Africa/Lagos';

export const Route = createFileRoute('/_driver/driver/end-of-shift')({
  component: DriverEndOfShiftPage,
});

function DriverEndOfShiftPage() {
  const navigate = useNavigate();
  const { user } = useDriverAuth();
  const { data: remittance = [], isLoading } = useTodayRemittance();

  const parcels = remittance.map((row) => ({
    id: row.tracking_number,
    recipientName: row.customer_name ?? 'Customer',
    cashCollected: Number.parseFloat(row.cash_collected) || 0,
    deliveredAt: formatInTimeZone(new Date(row.delivered_at), LOGISTICS_OPS_TZ, 'HH:mm'),
  }));

  if (isLoading) {
    return (
      <div className="text-muted-foreground flex min-h-[40dvh] items-center justify-center text-sm">
        Loading today&apos;s deliveries…
      </div>
    );
  }

  return (
    <EndOfShift
      riderName={driverDisplayName(user)}
      parcels={parcels}
      onCancel={() => navigate({ to: '/driver/profile' })}
      onDone={() => navigate({ to: '/driver' })}
    />
  );
}
