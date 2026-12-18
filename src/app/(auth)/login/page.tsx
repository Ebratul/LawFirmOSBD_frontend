import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { AuthHeading } from '@/features/auth/auth-heading';
import { LoginForm } from '@/features/auth/login-form';
import { isSignedIn } from '@/lib/api-server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('auth'))('loginTitle') };
}

export default async function LoginPage() {
  if (await isSignedIn()) redirect('/dashboard');
  const t = await getTranslations('auth');
  return (
    <>
      <AuthHeading title={t('loginTitle')}>{t('loginText')}</AuthHeading>
      <LoginForm />
    </>
  );
}
