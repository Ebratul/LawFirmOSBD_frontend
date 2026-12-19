/** In this order, because most browsers also name the ones they are built on. */
const BROWSERS: [RegExp, string][] = [
  [/Edg/, 'Edge'],
  [/OPR|Opera/, 'Opera'],
  [/SamsungBrowser/, 'Samsung Internet'],
  [/UCBrowser/, 'UC Browser'],
  [/Firefox|FxiOS/, 'Firefox'],
  [/Chrome|CriOS/, 'Chrome'],
  [/Safari/, 'Safari'],
];
const SYSTEMS: [RegExp, string][] = [
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/Mac OS X/, 'Mac'],
  [/Linux|CrOS/, 'Linux'],
];
const MOBILE = /iPhone|iPad|Android/;

/** Such as "Chrome, Windows". Undefined when the browser did not say. */
export function deviceName(userAgent: string | null): { name: string | undefined; mobile: boolean } {
  const find = (names: [RegExp, string][]) => names.find(([pattern]) => pattern.test(userAgent ?? ''))?.[1];
  return { name: [find(BROWSERS), find(SYSTEMS)].filter(Boolean).join(', ') || undefined, mobile: MOBILE.test(userAgent ?? '') };
}
