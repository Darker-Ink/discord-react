import { DiscordURL, type StudentHubInfo } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './HubEmailStep.module.css';

interface HubEmailStepProps extends ModalRenderProps {
  email: string;
  onChange: (email: string) => void;

  /** The code is on its way. */
  onSend: (hubId?: string) => void;

  /** The address could be for any of these. */
  onSelect: (hubs: StudentHubInfo[]) => void;

  /** There's no hub for it. */
  onWaitlist: () => void;
}

export const HubEmailStep = ({ email, onChange, onSend, onSelect, onWaitlist, ...props }: HubEmailStepProps) => {
  const { error, ...form } = useSubmit(async () => {
    const { has_matching_guild: isSent, guilds_info: hubs } = await client.studentHubs.sendCode(email);

    if (isSent) {
      onSend(hubs.at(0)?.id);
    } else if (hubs.length === 0) {
      onWaitlist();
    } else if (hubs.length === 1) {
      await client.studentHubs.sendCode(email, hubs[0].id);
      onSend(hubs[0].id);
    } else {
      onSelect(hubs);
    }
  });

  return (
    <FormModalFrame
      {...props}
      form={form}
      title={intl.string(t.HUB_EMAIL_CONNECTION_CONTENT_HEADER)}
      submitText={intl.string(t.HUB_EMAIL_CONNECTION_CONTENT_BUTTON)}
      cancelText={null}
      noValidate
    >
      <TextInput
        label={intl.string(t.HUB_EMAIL_CONNECTION_CONTENT_INPUT_HEADER)}
        placeholder={intl.string(t.HUB_EMAIL_CONNECTION_CONTENT_INPUT_PLACEHOLDER)}
        value={email}
        onChange={onChange}
        error={error}
      />

      <Text className={styles.terms} variant="body-xs/normal" color="text-muted">
        {intl.format(t.HUB_EMAIL_CONNECTION_COMBINED_TOS_AND_PP_AND_DESCRIPTION, {
          termsURL: DiscordURL.Terms,
          privacyURL: DiscordURL.Privacy,
        })}
      </Text>
    </FormModalFrame>
  );
};
