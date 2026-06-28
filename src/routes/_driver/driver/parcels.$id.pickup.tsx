import { createFileRoute, useNavigate } from '@tanstack/react-router';

import { PickupFlow } from '@/features/driver/screens/PickupFlow';

export const Route = createFileRoute('/_driver/driver/parcels/$id/pickup')({
  component: PickupFlowPage,
});

function PickupFlowPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  return (
    <PickupFlow
      parcelId={id}
      onCancel={() => navigate({ to: '/driver/parcels/$id', params: { id } })}
      onComplete={() => navigate({ to: '/driver' })}
    />
  );
}
