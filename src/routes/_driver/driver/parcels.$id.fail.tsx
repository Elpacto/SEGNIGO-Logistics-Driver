import { createFileRoute, useNavigate } from '@tanstack/react-router';

import { FailedDelivery } from '@/features/driver/screens/FailedDelivery';

export const Route = createFileRoute('/_driver/driver/parcels/$id/fail')({
  component: DriverFailPage,
});

function DriverFailPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  return (
    <FailedDelivery
      parcelId={id}
      onCancel={() => navigate({ to: '/driver/parcels/$id', params: { id } })}
      onComplete={() => navigate({ to: '/driver' })}
    />
  );
}
