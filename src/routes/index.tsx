import { createFileRoute, redirect } from '@tanstack/react-router';

// `/` redirects to the driver home (the `/_driver/driver` index path renders at `/driver`).
export const Route = createFileRoute('/')({
  beforeLoad: () => {
    throw redirect({ to: '/driver' });
  },
});
