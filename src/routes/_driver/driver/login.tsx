import { createFileRoute, useNavigate } from '@tanstack/react-router';

import { LoginFlow } from '@/features/driver/screens/LoginFlow';

export const Route = createFileRoute('/_driver/driver/login')({
  component: DriverLoginPage,
});

function DriverLoginPage() {
  const navigate = useNavigate();
  return (
    <LoginFlow
      onSignedIn={() => navigate({ to: '/driver' })}
      onCallDispatcher={() => {
        window.location.href = 'tel:+2348000000000';
      }}
    />
  );
}
