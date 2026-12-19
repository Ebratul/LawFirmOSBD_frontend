import 'server-only';
import { isDay } from './format';

/** Who runs the site. Read while running, so a change needs only a restart. Empty until the owner has decided. */
export function getSite(locale: string) {
  const { OPERATOR_NAME, OPERATOR_ADDRESS, SUPPORT_PHONE, SERVER_COUNTRY, LEGAL_DATE } = process.env;
  const country = /^[A-Z]{2}$/.test(SERVER_COUNTRY ?? '') ? new Intl.DisplayNames(locale, { type: 'region' }).of(SERVER_COUNTRY!) : undefined;
  return {
    operator: OPERATOR_NAME || undefined,
    address: OPERATOR_ADDRESS || undefined,
    phone: SUPPORT_PHONE || undefined,
    country,
    /** The day from which the policy and terms apply. Without it, they are shown as a draft. */
    legalDate: isDay(LEGAL_DATE) ? LEGAL_DATE : undefined,
  };
}

/** 01712-345678 becomes +8801712345678, which also works from abroad. */
export const phoneLink = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, '').replace(/^0/, '+880')}`;
