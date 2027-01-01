import { useRef, useState } from 'react';
import { Button, ImagePlusIcon, Text } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { readDataUri } from '@/shared/lib/readDataUri';
import styles from './RoleIconUpload.module.css';

interface RoleIconUploadProps {
  onUpload: (dataUri: string) => void;
}

/** 256 KB. */
const MAX_SIZE = 256 * 1024;

export const RoleIconUpload = ({ onUpload }: RoleIconUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isTooBig, setIsTooBig] = useState(false);

  const selectFile = async (file: File) => {
    setIsTooBig(file.size > MAX_SIZE);

    if (file.size <= MAX_SIZE) {
      onUpload(await readDataUri(file));
    }
  };

  return (
    <div className={styles.upload}>
      <div className={styles.icon}>
        <ImagePlusIcon size="custom" width={40} height={40} color="currentColor" />
      </div>

      <Text variant="body-md/normal">{intl.string(t.ROLE_ICON_UPLOAD_FILES_INFO)}</Text>

      <Button
        variant="primary"
        text={intl.string(t.ROLE_ICON_UPLOAD_BROWSE_FILES)}
        onClick={() => inputRef.current?.click()}
      />

      {isTooBig && (
        <Text className={styles.error} variant="body-sm/normal" color="text-feedback-critical" role="alert">
          {intl.string(t.ROLE_ICON_UPLOAD_FILE_TOO_BIG)}
        </Text>
      )}

      <input
        ref={inputRef}
        type="file"
        hidden
        accept=".jpg,.jpeg,.png"
        onChange={({ currentTarget: input }) => {
          const file = input.files?.[0];

          // Without this, picking the same file again does nothing.
          input.value = '';

          if (file) {
            void selectFile(file);
          }
        }}
      />
    </div>
  );
};
