import type { SavedMessage } from '@discord/core';
import { useState } from 'react';

const getId = ({ save_data: data }: SavedMessage) => data.message_id;

/** Keeps every one at its place while the list is open, even when its time changes. New ones go to the end. */
export const useKeptOrder = (saved: SavedMessage[]) => {
  const [ids, setIds] = useState<string[]>([]);
  const byId = new Map(saved.map((savedMessage) => [getId(savedMessage), savedMessage]));
  const known = ids.filter((id) => byId.has(id));
  const added = [...byId.keys()].filter((id) => !ids.includes(id));

  if (added.length > 0 || known.length < ids.length) {
    setIds([...known, ...added]);
  }

  return [...known, ...added].map((id) => byId.get(id)!);
};
