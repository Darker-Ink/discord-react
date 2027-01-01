import { useRef, useState } from 'react';
import clsx from 'clsx';
import {
  Button,
  Field,
  FocusRing,
  InputField,
  Text,
  UploadIcon,
  splitFieldProps,
  type FieldOwnProps,
} from 'discord-mana';
import { checkFile, type FileRules } from './checkFile';
import styles from './FileDropField.module.css';

export interface FileDropFieldProps extends FieldOwnProps, FileRules {
  file: File | null;
  onChange: (file: File) => void;

  /** For errors that are shown somewhere else than under the field. */
  onError?: (message: string) => void;

  placeholder?: string;
  buttonText?: string;
}

/** Click it or drop a file on it. Files of the wrong type or that are too big show an error instead. */
export const FileDropField = ({
  file,
  onChange,
  onError,
  placeholder = 'Choose a file',
  buttonText = 'Browse',
  extensions,
  wrongTypeText,
  maxSize,
  tooBigText,
  prepare,
  ...props
}: FileDropFieldProps) => {
  const { fieldProps } = splitFieldProps(props);
  const boxRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string>();
  const [isDropping, setIsDropping] = useState(false);

  const selectFile = async (selected: File) => {
    const result = await checkFile(selected, { extensions, wrongTypeText, maxSize, tooBigText, prepare });

    if ('error' in result) {
      (onError ?? setError)(result.error);
    } else {
      setError(undefined);
      onChange(result.file);
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (files?.[0]) {
      void selectFile(files[0]);
    }
  };

  return (
    <Field {...fieldProps} errorMessage={error ?? fieldProps.errorMessage}>
      {(field) => (
        <FocusRing within ringTarget={boxRef}>
          <InputField
            ref={boxRef}
            className={clsx(styles.box, { [styles.dropping]: isDropping })}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDropping(true);
            }}
            onDragLeave={() => setIsDropping(false)}
            onDrop={(event) => {
              event.preventDefault();
              event.stopPropagation();
              setIsDropping(false);
              handleFiles(event.dataTransfer.files);
            }}
          >
            <UploadIcon size="sm" />

            <Text variant="body-md/normal" color={file ? 'text-default' : 'text-muted'} lineClamp={1}>
              {file?.name ?? placeholder}
            </Text>

            <div className={styles.button} aria-hidden>
              <Button variant="secondary" size="sm" text={buttonText} tabIndex={-1} />
            </div>

            <input
              id={field.controlId}
              type="file"
              className={styles.input}
              accept={extensions.map((extension) => `.${extension}`).join(',')}
              aria-describedby={field.describedById}
              aria-invalid={!!field.errorMessageId}
              onChange={({ currentTarget: input }) => {
                handleFiles(input.files);

                // Without this, picking the same file again does nothing.
                input.value = '';
              }}
            />
          </InputField>
        </FocusRing>
      )}
    </Field>
  );
};
