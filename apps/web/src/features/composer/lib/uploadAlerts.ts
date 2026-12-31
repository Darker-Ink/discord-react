import { defineAlert } from '@/features/modals';

const MEGABYTE = 1024 * 1024;

export const filesTooBig = defineAlert<{ limit: number }>(({ limit }) => ({
  title: 'Your files are too powerful',
  subtitle: `Max file size is ${Math.round(limit / MEGABYTE)} MB.`,
}));

export const tooManyFiles = defineAlert<{ limit: number }>(({ limit }) => ({
  title: 'Too many uploads!',
  subtitle: `You can only upload ${limit} files at a time!`,
}));
