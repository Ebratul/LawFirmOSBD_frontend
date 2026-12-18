import { ApiError } from './api-error';

interface UploadLink {
  url: string;
  headers: Record<string, string>;
}

/**
 * Sends a file straight to the storage. Uses XMLHttpRequest because fetch cannot report progress.
 * `signal` stops it when the reader closes the form.
 */
export function sendFile({ url, headers }: UploadLink, file: File, onProgress: (percent: number) => void, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const fail = () => reject(new ApiError(request.status, 'UPLOAD_FAILED'));
    request.upload.onprogress = ({ loaded, total }) => onProgress(Math.floor((loaded / total) * 100));
    request.onload = () => (request.status === 200 ? resolve() : fail());
    request.onerror = fail;
    request.onabort = fail;
    signal.addEventListener('abort', () => request.abort());
    request.open('PUT', url);
    for (const [name, value] of Object.entries(headers)) request.setRequestHeader(name, value);
    request.send(file);
  });
}
