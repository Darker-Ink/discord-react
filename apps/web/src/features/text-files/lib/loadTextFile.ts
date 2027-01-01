/** The start of a text file. */
export interface TextFile {
  text: string;

  /** What wasn't loaded. */
  bytesLeft: number;
}

const MAX_BYTES = 50_000;

/** Characters that can't be seen, or that change the direction of the text around them. */
const INVISIBLE = new RegExp(
  `${/\p{Cf}|\p{Zl}|\p{Zp}|[^\P{Cc}\n\t]|[^\P{Zs} ]/u.source}|[\\u034F\\u17B4\\u17B5\\u1160\\u3164\\uFFA0]`,
  'gu',
);

const createDecoder = (contentType: string | undefined) => {
  const charset = contentType?.split('charset=')[1] ?? 'utf-8';

  try {
    return new TextDecoder(charset);
  } catch (error) {
    if (contentType?.startsWith('text') || charset.toLowerCase().includes('utf')) {
      return new TextDecoder();
    }

    throw error;
  }
};

export const loadTextFile = async (url: string, contentType: string | undefined, signal: AbortSignal) => {
  const response = await fetch(url, { headers: { Range: `bytes=0-${MAX_BYTES}`, Accept: 'text/plain' }, signal });

  if (!response.ok) {
    throw new Error(`The file answered with ${response.status}.`);
  }

  const bytes = await response.arrayBuffer();
  const text = createDecoder(contentType).decode(bytes);
  const fullSize = Number(response.headers.get('content-range')?.split('/')[1]);
  const bytesLeft = fullSize ? fullSize - bytes.byteLength : 0;

  // The last character can be cut in half.
  return { text: (bytesLeft > 0 ? text.slice(0, -1) : text).replace(INVISIBLE, ''), bytesLeft };
};
