import { createFileRoute, Outlet } from '@tanstack/react-router';

import { DriverAppLayout } from '@/features/driver/components/DriverAppLayout';

export const Route = createFileRoute('/_driver')({
  component: DriverLayout,
});

function DriverLayout() {
  return (
    <DriverAppLayout>
      <Outlet />
    </DriverAppLayout>
  );
}
