import { createFileRoute, useNavigate } from '@tanstack/react-router';

import { useParcelDetail } from '@/features/driver/api/queries';
import { PageLoading } from '@/features/driver/components/PageLoading';
import { mapDetailToView } from '@/features/driver/lib/adapters';
import { DeliverFlow } from '@/features/driver/screens/DeliverFlow';

export const Route = createFileRoute('/_driver/driver/parcels/$id/deliver')({
  component: DriverDeliverPage,
});

function DriverDeliverPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useParcelDetail(id);

  if (isLoading || !data) return <PageLoading label="Preparing delivery…" />;
  const parcel = mapDetailToView(data);

  return (
    <DeliverFlow
      parcelId={id}
      recipientName={parcel.recipientName}
      codAmount={parcel.codAmount}
      currency={parcel.currency}
      onCancel={() => navigate({ to: '/driver/parcels/$id', params: { id } })}
      onComplete={() => navigate({ to: '/driver' })}
    />
  );
}
