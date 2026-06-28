import { createFileRoute, useNavigate } from '@tanstack/react-router';

import { useParcelDetail } from '@/features/driver/api/queries';
import { PageLoading } from '@/features/driver/components/PageLoading';
import { mapDetailToView } from '@/features/driver/lib/adapters';
import { PartialDeliveryFlow } from '@/features/driver/screens/PartialDeliveryFlow';

export const Route = createFileRoute('/_driver/driver/parcels/$id/partial')({
  component: DriverPartialPage,
});

function DriverPartialPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useParcelDetail(id);

  if (isLoading || !data) return <PageLoading label="Loading items…" />;
  const parcel = mapDetailToView(data);

  return (
    <PartialDeliveryFlow
      parcelId={id}
      recipientName={parcel.recipientName}
      codAmount={parcel.codAmount}
      currency={parcel.currency}
      items={parcel.items}
      onCancel={() => navigate({ to: '/driver/parcels/$id', params: { id } })}
      onComplete={() => navigate({ to: '/driver' })}
    />
  );
}
