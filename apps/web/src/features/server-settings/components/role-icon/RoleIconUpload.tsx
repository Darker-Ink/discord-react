import { useRef, useState } from 'react';
import { Button, ImagePlusIcon, Text } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { readDataUri } from '@/shared/lib/readDataUri';
import sparkles from '@/features/server-settings/assets/role-icon-sparkles.svg';
import styles from './RoleIconUpload.module.css';

interface RoleIconUploadProps {
  onUpload: (dataUri: string) => void;
}

/** 256 KB, with a thousand bytes each. */
const MAX_SIZE = 256_000;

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
      <div className={styles.artwork}>
        <img src={sparkles} alt="" />

        <div className={styles.icon}>
          <ImagePlusIcon size="custom" width={40} height={40} color="currentColor" />
        </div>
      </div>

      <Text className={styles.hint} variant="body-md/normal" color="text-default">
        {intl.string(t.ROLE_ICON_UPLOAD_FILES_INFO)}
      </Text>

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
