import type { Channel } from '@discord-react/core';
import type { DragEvent } from 'react';
import { addUploads, sendFiles } from '@/features/composer/lib/uploads';
import { useCanUpload } from './useCanUpload';

const hasFiles = ({ dataTransfer }: DragEvent) => dataTransfer.types.includes('Files');

/** For the part of the screen where files can be dropped. With shift they're sent right away. */
export const useFileDrop = (channel: Channel) => {
  const canUpload = useCanUpload(channel);

  return {
    onDragOver: (event: DragEvent) => {
      if (hasFiles(event)) {
        event.preventDefault();
        event.dataTransfer.dropEffect = canUpload ? 'copy' : 'none';
      }
    },

    // Without this the browser opens the file.
    onDrop: (event: DragEvent) => {
      const files = [...event.dataTransfer.files];

      if (files.length === 0) {
        return;
      }

      event.preventDefault();

      if (canUpload) {
        (event.shiftKey ? sendFiles : addUploads)(channel.id, files);
      }
    },
  };
};
