import { useState, type DragEvent } from 'react';
import { confirmInstall } from '@/features/settings/pages/client/lib/pluginModals';

const hasFiles = ({ dataTransfer }: DragEvent) => dataTransfer.types.includes('Files');

/** Installs a file that's dropped on the element. */
export const usePluginDrop = () => {
  const [isDropping, setIsDropping] = useState(false);

  const dropProps = {
    onDragOver: (event: DragEvent) => {
      if (hasFiles(event)) {
        event.preventDefault();
        setIsDropping(true);
      }
    },

    onDragLeave: ({ currentTarget, relatedTarget }: DragEvent) => {
      if (!(relatedTarget instanceof Node && currentTarget.contains(relatedTarget))) {
        setIsDropping(false);
      }
    },

    onDrop: (event: DragEvent) => {
      const file = event.dataTransfer.files[0];

      event.preventDefault();
      setIsDropping(false);

      if (file) {
        void confirmInstall.open({ file });
      }
    },
  };

  return { isDropping, dropProps };
};
