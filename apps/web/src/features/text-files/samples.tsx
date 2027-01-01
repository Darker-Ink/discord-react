import { openModal } from 'discord-mana';
import type { ModalSamples } from '@/features/modal-gallery';
import { TextFilePreview } from './components/TextFilePreview';
import { sampleJson, sampleMarkdown } from './sampleFiles';
import { textFileModals } from './modals';

const openPreview = (fileName: string, text: string) => {
  const file = new Blob([text]);
  const url = URL.createObjectURL(file);

  openModal(() => <TextFilePreview url={url} fileName={fileName} fileSize={file.size} fallback={null} />);
};

const openWholeFile = (fileName: string, language: string, text: string) => {
  const file = new Blob([text]);

  return textFileModals.wholeFile.open({
    url: URL.createObjectURL(file),
    fileName,
    fileSize: file.size,
    file: { text, bytesLeft: 0 },
    initialView: { language, isWrapped: true, isFormatted: true },
  });
};

export const samples: ModalSamples = {
  title: 'Text files',
  modals: {
    'Markdown in a message': () => openPreview('recipes.md', sampleMarkdown),
    'Code in a message': () => openPreview('soups.json', sampleJson),
    'Whole markdown file': () => openWholeFile('recipes.md', 'md', sampleMarkdown),
    'Whole code file': () => openWholeFile('soups.json', 'json', sampleJson),
  },
};
