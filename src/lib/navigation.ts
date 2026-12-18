/**
 * A full page load, used when the signed-in person or firm changes.
 * It clears everything the router cached for the previous one.
 */
export function reloadTo(path: '/dashboard' | '/login' | '/admin' | '/admin/login'): void {
  window.location.assign(path);
}
