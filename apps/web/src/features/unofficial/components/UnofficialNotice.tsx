import { intl, t } from '@discord/i18n';
import { Modal, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { rememberNotice } from '@/features/unofficial/lib/seenNotice';
import { SOURCE_URL } from '@/shared/lib/project';

const DISCORD_URL = 'https://discord.com/app';

/** What everyone should know before they log in. */
export const UnofficialNotice = (props: ModalRenderProps) => (
  <Modal
    {...props}
    dismissable={false}
    size="md"
    title={intl.string(t.UNOFFICIAL_NOTICE_TITLE)}
    actions={[
      {
        text: intl.string(t.UNOFFICIAL_NOTICE_LEAVE),
        variant: 'secondary',
        onClick: () => window.open(DISCORD_URL, '_blank', 'noopener'),
      },
      {
        text: intl.string(t.UNOFFICIAL_NOTICE_ACCEPT),
        variant: 'primary',

        onClick: () => {
          rememberNotice();
          props.onClose();
        },
      },
    ]}
  >
    <Stack gap={12}>
      <Text variant="body-md/normal" color="text-default">
        {intl.format(t.UNOFFICIAL_NOTICE_SOURCE, { url: SOURCE_URL })}
      </Text>

      <Text variant="body-md/normal" color="text-default">
        {intl.format(t.UNOFFICIAL_NOTICE_RISK, {})}
      </Text>

      <Text variant="body-md/normal" color="text-default">
        {intl.string(t.UNOFFICIAL_NOTICE_AUDIENCE)}
      </Text>
    </Stack>
  </Modal>
);
