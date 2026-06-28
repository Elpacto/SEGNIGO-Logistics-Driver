import { createFileRoute } from '@tanstack/react-router';

import { ScanPage } from '@/features/driver/screens/ScanPage';

export const Route = createFileRoute('/_driver/driver/scan')({
  component: ScanPage,
});
