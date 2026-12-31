import { useEffect, useState } from 'react';

const COPIED_DURATION = 1000;

/** Copies a link, and tells for a moment that it did. */
export const useCopyLink = (url: string) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) {
      return;
    }

    const timeout = setTimeout(() => setIsCopied(false), COPIED_DURATION);

    return () => clearTimeout(timeout);
  }, [isCopied]);

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
  };

  return { copy, isCopied };
};
