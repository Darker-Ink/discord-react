export interface PutOptions {
  headers: Record<string, string>;
  body?: Blob;
  signal: AbortSignal;

  /** Gets the bytes that were sent so far. */
  onSent?: (bytes: number) => void;
}

interface PutAnswer {
  status: number;

  /** What the storage has already, while it's not everything. */
  range: string | null;
}

/** The storage wants the rest of the file. */
const INCOMPLETE = 308;

/** With `XMLHttpRequest`, because `fetch` doesn't tell how much was sent. */
export const putFile = (url: string, { headers, body, signal, onSent }: PutOptions) => {
  return new Promise<PutAnswer>((resolve, reject) => {
    signal.throwIfAborted();

    const request = new XMLHttpRequest();
    const abort = () => request.abort();

    request.open('PUT', url);

    for (const [name, value] of Object.entries(headers)) {
      request.setRequestHeader(name, value);
    }

    if (onSent) {
      request.upload.onprogress = ({ loaded }) => onSent(loaded);
    }

    request.onload = () => {
      const { status } = request;

      // Browsers complain when there's no permission to read it, which is how it is when everything was sent.
      resolve({ status, range: status === INCOMPLETE ? request.getResponseHeader('Range') : null });
    };

    request.onerror = () => reject(new Error('The connection was lost'));
    request.onabort = () => reject(signal.reason);
    request.onloadend = () => signal.removeEventListener('abort', abort);
    signal.addEventListener('abort', abort);

    request.send(body);
  });
};
