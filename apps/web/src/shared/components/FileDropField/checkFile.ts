import { formatFileSize } from 'discord-mana';
import { errorMessage } from '@/features/modals';

export interface FileRules {
  /** Without a dot, like `png`. */
  extensions: string[];

  /** What to say about any other file. */
  wrongTypeText?: (file: File) => string;

  /** In bytes. */
  maxSize?: number;

  /** What to say about a file that's too big. */
  tooBigText?: string;

  /** Changes the file before its size is checked, like making an image smaller. Throw a `UserError` to refuse it. */
  prepare?: (file: File) => File | Promise<File>;
}

/** 512 KB rather than 512.00 KB. */
export const formatMaxSize = (bytes: number) => formatFileSize(bytes).replace('.00', '');

type CheckedFile = { file: File } | { error: string };

export const checkFile = async (original: File, rules: FileRules): Promise<CheckedFile> => {
  const { extensions, maxSize = Infinity, prepare } = rules;
  const extension = original.name.split('.').at(-1)?.toLowerCase() ?? '';

  if (!extensions.includes(extension)) {
    return { error: rules.wrongTypeText?.(original) ?? 'Unsupported file format' };
  }

  try {
    const file = prepare ? await prepare(original) : original;

    if (file.size > maxSize) {
      return { error: rules.tooBigText ?? `That file was too big! Files must be under ${formatMaxSize(maxSize)}.` };
    }

    return { file };
  } catch (error) {
    return { error: errorMessage(error) };
  }
};
