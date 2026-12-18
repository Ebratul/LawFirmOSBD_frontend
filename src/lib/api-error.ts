/** A failed API call. `fields` holds names such as "phone" that need correcting. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly fields: string[] = [],
  ) {
    super(code);
    this.name = 'ApiError';
  }
}

interface ErrorBody {
  error?: { code?: string; details?: { path: string }[] };
}

export async function toApiError(res: Response): Promise<ApiError> {
  const body = (await res.json().catch(() => ({}))) as ErrorBody;
  const fields = body.error?.details?.map((detail) => detail.path.split('.')[1] ?? '') ?? [];
  return new ApiError(res.status, body.error?.code ?? 'UNKNOWN', fields);
}
