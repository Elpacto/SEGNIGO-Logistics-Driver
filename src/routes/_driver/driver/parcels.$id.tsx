import { createFileRoute, useNavigate } from '@tanstack/react-router';

import { useParcelDetail } from '@/features/driver/api/queries';
import { PageLoading } from '@/features/driver/components/PageLoading';
import { mapDetailToView } from '@/features/driver/lib/adapters';
import {
  DRIVER_ACTION_LABEL,
  driverActionForStatus,
} from '@/features/driver/lib/driver-status-ui';
import { ParcelDetail } from '@/features/driver/screens/ParcelDetail';

export const Route = createFileRoute('/_driver/driver/parcels/$id')({
  component: DriverParcelDetailPage,
});

function DriverParcelDetailPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useParcelDetail(id);

  if (isLoading) return <PageLoading label="Loading stop…" />;
  if (isError || !data) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
        <p className="text-muted-foreground text-sm">Stop not found or not assigned to you.</p>
        <button
          type="button"
          className="text-primary text-sm font-semibold"
          onClick={() => navigate({ to: '/driver' })}
        >
          Back to queue
        </button>
      </div>
    );
  }

  const parcel = mapDetailToView(data);
  const action = driverActionForStatus(parcel.status);

  const handlePrimary = () => {
    if (action === 'pickup') {
      navigate({ to: '/driver/parcels/$id/pickup', params: { id } });
      return;
    }
    if (action === 'deliver') {
      navigate({ to: '/driver/parcels/$id/deliver', params: { id } });
      return;
    }
  };

  return (
    <ParcelDetail
      parcel={parcel}
      primaryActionLabel={action ? DRIVER_ACTION_LABEL[action] : null}
      onBack={() => navigate({ to: '/driver' })}
      onCall={(phone) => {
        window.location.href = `tel:${phone.replace(/\s/g, '')}`;
      }}
      onNavigate={(address) => {
        window.open(
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
          '_blank',
          'noopener,noreferrer',
        );
      }}
      onPrimaryAction={action ? handlePrimary : undefined}
      onReportProblem={() => navigate({ to: '/driver/parcels/$id/fail', params: { id } })}
      onPartialDelivery={() => navigate({ to: '/driver/parcels/$id/partial', params: { id } })}
    />
  );
}
