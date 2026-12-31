import { useEffect, useState } from 'react';

/** An address to show a file by, for as long as the component is there. */
export const useObjectUrl = (file: Blob | undefined) => {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    if (!file) {
      return;
    }

    const next = URL.createObjectURL(file);

    // It has to be made in the effect that also cleans it up.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(next);

    return () => URL.revokeObjectURL(next);
  }, [file]);

  return url;
};
