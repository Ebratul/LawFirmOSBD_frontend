import { ApiError, toApiError } from './api-error';

/** Changes data from the browser. Reading happens in server components. */
export async function apiSend(method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: object): Promise<void> {
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      method,
      ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError(0, 'NETWORK');
  }
  if (!res.ok) throw await toApiError(res);
}
