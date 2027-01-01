import { intl, t, type PlainMessage } from '@discord/i18n';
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
  type IconProps,
  type ModalRenderProps,
} from 'discord-mana';
import styles from './FilesFailedModal.module.css';

type Icon = FunctionComponent<IconProps<'color'>>;

const ResizeDeniedIcon: Icon = ({ color }) => (
  <svg width={18} height={22} viewBox="0 0 18 22">
    <path
      fill={String(color)}
      fillRule="evenodd"
      d="M2 0H13.414L18 4.586V20C18 21.103 17.103 22 16 22H2C0.897 22 0 21.103 0 20V2C0 0.898 0.897 0 2 0ZM12 1V6H17L12 1ZM11.9444 10.2778L10.6667 9H14V12.3333L12.7222 11.0556L11.1278 12.6611L10.3389 11.8722L11.9444 10.2778ZM5.27778 11.0556L4 12.3333V9H7.33333L6.05556 10.2778L7.66111 11.8722L6.87222 12.6611L5.27778 11.0556ZM6.05556 17.7222L7.33333 19H4V15.6667L5.27778 16.9444L6.87222 15.3389L7.66111 16.1278L6.05556 17.7222ZM12.7222 16.9444L14 15.6667V19H10.6667L11.9444 17.7222L10.3389 16.1278L11.1278 15.3389L12.7222 16.9444Z"
    />
  </svg>
);

const REASONS = {
  tooBig: { icon: FileWarningIcon, text: t.UPLOAD_ERROR_TOO_LARGE },
  wrongType: { icon: FileDenyIcon, text: t.UPLOAD_ERROR_WRONG_TYPE },
  animated: { icon: ResizeDeniedIcon, text: t.UPLOAD_ERROR_RESIZE_ANIMATED },
  rateLimited: { icon: SpeedometerIcon, text: t.UPLOAD_ERROR_RATE_LIMIT },
  tooManyEmoji: { icon: CircleInformationIcon, text: t.UPLOAD_ERROR_TOO_MANY_EMOJI },
  tooManyAnimatedEmoji: { icon: CircleInformationIcon, text: t.UPLOAD_ERROR_TOO_MANY_ANIMATED_EMOJI },
} satisfies Record<string, { icon: Icon; text: PlainMessage }>;

export interface FailedFile {
  name: string;
  reason: keyof typeof REASONS;
}

const FailedFileRow = ({ name, reason }: FailedFile) => {
  const { icon: Icon, text } = REASONS[reason];
  const canRetry = reason === 'rateLimited';

  return (
    <div className={styles.file}>
      <Icon color="var(--primary-300)" />

      <div className={styles.info}>
        <Text variant="body-md/normal" className={styles.name}>
          {name}
        </Text>

        <Text variant="body-sm/normal" color="text-subtle">
          {intl.string(text)}
        </Text>
      </div>

      <Tooltip
        asContainer
        position="right"
        text={canRetry ? intl.string(t.UPLOAD_ERROR_RETRY) : intl.string(t.UPLOAD_ERROR_TITLE)}
      >
        <CircleErrorIcon
          size="custom"
          width={20}
          height={20}
          color={canRetry ? 'hsl(22.252 calc(var(--saturation-factor, 1) * 67.111%) 55.882%)' : 'var(--red-400)'}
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
    title={intl.string(t.IMAGE_INPUT_ERROR_MODAL_TITLE)}
    actions={[{ text: intl.string(t.GOT_IT), variant: 'secondary', onClick: props.onClose }]}
  >
    <Stack gap={8}>
      {files.map((file, index) => (
        <FailedFileRow key={index} {...file} />
      ))}
    </Stack>
  </Modal>
);
