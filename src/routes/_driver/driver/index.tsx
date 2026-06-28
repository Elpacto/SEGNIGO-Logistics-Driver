import { createFileRoute, useNavigate } from '@tanstack/react-router';

import { useAssignedParcels, useCashSummary } from '@/features/driver/api/queries';
import { SyncConflictSheet } from '@/features/driver/components/SyncConflictSheet';
import { useDriverAuth } from '@/features/driver/context/DriverAuthContext';
import { mapListItemToQueueParcel } from '@/features/driver/lib/adapters';
import { driverDisplayName } from '@/features/driver/lib/driver-display-name';
import { TodaysQueue } from '@/features/driver/screens/TodaysQueue';

export const Route = createFileRoute('/_driver/driver/')({
  component: DriverQueuePage,
});

function DriverQueuePage() {
  const navigate = useNavigate();
  const { user } = useDriverAuth();
  const { data: parcels = [], isLoading, refetch, isFetching } = useAssignedParcels();
  const { data: cashSummary } = useCashSummary();

  const queueParcels = parcels.map(mapListItemToQueueParcel);
  const stats = {
    assigned: cashSummary?.assigned_count ?? queueParcels.length,
    delivered: cashSummary?.delivered_today ?? 0,
    cash: Number.parseFloat(cashSummary?.cash_on_hand ?? '0') || 0,
  };

  return (
    <>
      <TodaysQueue
        riderName={driverDisplayName(user)}
        parcels={queueParcels}
        stats={stats}
        isLoading={isLoading}
        isRefreshing={isFetching}
        onRefresh={() => void refetch()}
        onScan={() => navigate({ to: '/driver/scan' })}
        onSelectParcel={(p) => navigate({ to: '/driver/parcels/$id', params: { id: p.id } })}
      />
      <SyncConflictSheet />
    </>
  );
}
