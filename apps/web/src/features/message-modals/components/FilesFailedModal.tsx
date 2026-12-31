import type { FunctionComponent } from 'react';
import {
  CircleErrorIcon,
  CircleInformationIcon,
  FileDenyIcon,
  FileWarningIcon,
  Modal,
  SpeedometerIcon,
  Stack,
  Text,
  Tooltip,
  tokens,
  type IconProps,
  type ModalRenderProps,
} from 'discord-mana';
import styles from './FilesFailedModal.module.css';

type Icon = FunctionComponent<IconProps<'color'>>;

const REASONS = {
  tooBig: { icon: FileWarningIcon, text: 'File too large' },
  wrongType: { icon: FileDenyIcon, text: 'Wrong file type' },
  animated: { icon: FileWarningIcon, text: 'Cannot resize animated image' },
  rateLimited: { icon: SpeedometerIcon, text: 'Rate Limited' },
  tooManyEmoji: { icon: CircleInformationIcon, text: 'Too many emoji' },
  tooManyAnimatedEmoji: { icon: CircleInformationIcon, text: 'Too many animated emoji' },
} satisfies Record<string, { icon: Icon; text: string }>;

export interface FailedFile {
  name: string;
  reason: keyof typeof REASONS;
}

const FailedFileRow = ({ name, reason }: FailedFile) => {
  const { icon: Icon, text } = REASONS[reason];
  const canRetry = reason === 'rateLimited';

  return (
    <div className={styles.file}>
      <Icon color={tokens.colors.ICON_SUBTLE} />

      <div className={styles.info}>
        <Text variant="body-md/normal" lineClamp={1}>
          {name}
        </Text>

        <Text variant="body-sm/normal" color="text-subtle">
          {text}
        </Text>
      </div>

      <Tooltip asContainer position="right" text={canRetry ? 'Try again later' : 'Something went wrong'}>
        <CircleErrorIcon
          size="custom"
          width={20}
          height={20}
          color={canRetry ? tokens.colors.ICON_FEEDBACK_WARNING : tokens.colors.ICON_FEEDBACK_CRITICAL}
        />
      </Tooltip>
    </div>
  );
};

interface FilesFailedModalProps extends ModalRenderProps {
  files: FailedFile[];
}

export const FilesFailedModal = ({ files, ...props }: FilesFailedModalProps) => (
  <Modal
    {...props}
    title="Failed to upload files"
    actions={[{ text: 'Got It', variant: 'secondary', onClick: props.onClose }]}
  >
    <Stack gap={8}>
      {files.map((file, index) => (
        <FailedFileRow key={index} {...file} />
      ))}
    </Stack>
  </Modal>
);
