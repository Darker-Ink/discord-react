import { useState } from 'react';

/** Which of them weren't there at first. */
export const useNewIds = (ids: string[] | undefined): ReadonlySet<string> => {
  const [firstIds, setFirstIds] = useState(ids);

  if (ids && !firstIds) {
    setFirstIds(ids);
  }

  return new Set(ids?.filter((id) => firstIds && !firstIds.includes(id)));
};
