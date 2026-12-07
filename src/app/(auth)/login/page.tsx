import type { Metadata } from 'next';
import { LoginPortal } from '@/components/platform/login-portal';

export const metadata: Metadata = {
  title: 'Workspace Access — BizFlow',
  description:
    'Demonstration access portal for the BizFlow hospitality workspace. Live Supabase authentication ships in Phase 05.',
};

export default function LoginPage() {
  return <LoginPortal />;
}
