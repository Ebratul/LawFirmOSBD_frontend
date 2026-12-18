import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { AuthHeading, linkClass } from '@/features/auth/auth-heading';
import { SignupForm } from '@/features/auth/signup-form';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('auth'))('signupTitle') };
}

export default async function SignupPage() {
  const t = await getTranslations('auth');
  return (
    <>
      <AuthHeading title={t('signupTitle')}>{t('signupText')}</AuthHeading>
      <SignupForm />
      <p className="mt-4 border-t border-line pt-4">
        {t('hasAccount')}{' '}
        <Link href="/login" className={linkClass}>
          {t('loginButton')}
        </Link>
      </p>
    </>
  );
}
