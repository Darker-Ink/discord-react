import type { SavedMessage } from '@core/types';

/** The next reminder first, and the newest bookmark first. */
export const sortSavedMessages = (saved: Record<string, SavedMessage>) => {
  const all = Object.values(saved);

  return {
    reminders: all
      .filter(({ save_data: data }) => data.due_at)
      .sort((a, b) => Date.parse(a.save_data.due_at!) - Date.parse(b.save_data.due_at!)),

    bookmarks: all
      .filter(({ save_data: data }) => !data.due_at)
      .sort((a, b) => Date.parse(b.save_data.saved_at) - Date.parse(a.save_data.saved_at)),
  };
};

export const isOverdue = ({ save_data: { due_at: dueAt } }: SavedMessage) => {
  return Boolean(dueAt) && Date.parse(dueAt!) <= Date.now();
};
