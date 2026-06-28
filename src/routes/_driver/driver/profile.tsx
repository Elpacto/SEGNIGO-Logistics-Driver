import { createFileRoute, useNavigate } from '@tanstack/react-router';

import { useCashSummary } from '@/features/driver/api/queries';
import { useDriverAuth } from '@/features/driver/context/DriverAuthContext';
import { useRegisterDriverPush } from '@/features/driver/hooks/useRegisterDriverPush';
import { driverDisplayName } from '@/features/driver/lib/driver-display-name';
import { Profile } from '@/features/driver/screens/Profile';

export const Route = createFileRoute('/_driver/driver/profile')({
  component: DriverProfilePage,
});

function DriverProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useDriverAuth();
  const { data: cashSummary } = useCashSummary();
  useRegisterDriverPush();

  const cash = Number.parseFloat(cashSummary?.cash_on_hand ?? '0') || 0;
  const delivered = cashSummary?.delivered_today ?? 0;
  const failed = cashSummary?.failed_today ?? 0;

  return (
    <Profile
      riderName={driverDisplayName(user)}
      riderType="segnigo"
      today={{ delivered, failed, cash }}
      week={{ delivered, failed, cash, onTimeRate: 100 }}
      onEndShift={() => navigate({ to: '/driver/end-of-shift' })}
      onLogout={() => {
        logout();
        navigate({ to: '/driver/login' });
      }}
    />
  );
}
