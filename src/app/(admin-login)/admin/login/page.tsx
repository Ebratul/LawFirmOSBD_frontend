import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { AdminLoginForm } from '@/features/admin/login-form';
import { AuthHeading } from '@/features/auth/auth-heading';
import { isSignedIn } from '@/lib/api-server';

export const metadata: Metadata = { title: 'Admin', robots: { index: false } };

export default async function AdminLoginPage() {
  if (await isSignedIn('/admin/auth/me')) redirect('/admin');
  const t = await getTranslations('admin');
  return (
    <>
      <AuthHeading title={t('loginTitle')}>{t('loginText')}</AuthHeading>
      <AdminLoginForm />
    </>
  );
}
