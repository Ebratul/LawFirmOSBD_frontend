import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import { LegalText, type LegalDocument } from '@/features/public/legal-text';

const getText = async (): Promise<LegalDocument> => (await import(`../../../../content/terms.${await getLocale()}.json`)).default;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText()).title };
}

export default async function TermsPage() {
  return <LegalText document={await getText()} />;
}
