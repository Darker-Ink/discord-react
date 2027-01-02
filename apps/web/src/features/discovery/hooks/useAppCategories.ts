import type { AppCategory } from '@discord/core';
import { client } from '@/shared/lib/client';
import { useDirectory } from './useDirectory';

const NONE: AppCategory[] = [];

export const useAppCategories = () => {
  return useDirectory('categories', client.applications.directory.getCategories).value ?? NONE;
};
