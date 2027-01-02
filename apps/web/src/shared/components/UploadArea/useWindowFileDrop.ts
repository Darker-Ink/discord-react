import { useEffect, useEffectEvent, useState, type RefObject } from 'react';

/** The browser doesn't say when a file leaves the window, but it stops telling where the file is. */
const LEAVE_DELAY = 1000;

const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false;

const isFolder = (entry: FileSystemEntry | null): entry is FileSystemDirectoryEntry => entry?.isDirectory ?? false;

/** Without the folders. Those can only be read while the event is handled. */
const readDrop = ({ dataTransfer }: DragEvent) => {
  const items = [...(dataTransfer?.items ?? [])].filter(({ kind }) => kind === 'file');
  const entries = items.map((item) => ({ entry: item.webkitGetAsEntry(), file: item.getAsFile() }));

  return {
    files: entries.flatMap(({ entry, file }) => (file && !isFolder(entry) ? file : [])),
    folders: entries.map(({ entry }) => entry).filter(isFolder),
  };
};

export interface FileDrop {
  onDrop: (files: File[], folders: FileSystemDirectoryEntry[]) => void;
}

/** Whether someone drags files over the window, and over the area itself. */
export const useWindowFileDrop = (areaRef: RefObject<HTMLElement | null>, { onDrop }: FileDrop) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isOver, setIsOver] = useState(false);

  const handleDrop = useEffectEvent((event: DragEvent) => {
    if (!hasFiles(event)) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const { files, folders } = readDrop(event);

    onDrop(files, folders);
  });

  useEffect(() => {
    const area = areaRef.current;
    const { body } = document;
    const controller = new AbortController();
    const { signal } = controller;
    let timeout: ReturnType<typeof setTimeout>;

    const clear = () => {
      clearTimeout(timeout);
      setIsDragging(false);
      setIsOver(false);
    };

    body.addEventListener(
      'dragover',
      (event) => {
        if (hasFiles(event)) {
          event.preventDefault();
          event.dataTransfer!.dropEffect = 'copy';
          setIsDragging(true);

          clearTimeout(timeout);
          timeout = setTimeout(clear, LEAVE_DELAY);
        }
      },
      { signal },
    );

    body.addEventListener('drop', clear, { signal });
    document.addEventListener('dragend', clear, { signal });

    document.addEventListener(
      'keydown',
      ({ key }) => {
        if (key === 'Escape') {
          clear();
        }
      },
      { signal, capture: true },
    );

    area?.addEventListener('dragover', () => setIsOver(true), { signal });
    area?.addEventListener('dragleave', () => setIsOver(false), { signal });

    area?.addEventListener(
      'drop',
      (event) => {
        handleDrop(event);
        clear();
      },
      { signal },
    );

    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [areaRef]);

  return { isDragging, isOver };
};
