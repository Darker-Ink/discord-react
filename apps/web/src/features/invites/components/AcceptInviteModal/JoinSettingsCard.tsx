import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { ChevronSmallRightIcon, Clickable, SettingsIcon, Stack, Switch, Text, TextInput } from 'discord-mana';
import { useId, useState } from 'react';
import type { JoinSettings } from '@/features/invites/lib/joinWithInvite';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import styles from './JoinSettingsCard.module.css';

const MAX_NICKNAME_LENGTH = 32;

interface SettingSwitchProps {
  label: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}

const SettingSwitch = ({ label, isOn, onChange }: SettingSwitchProps) => (
  <Stack direction="horizontal" justify="space-between" align="center">
    <Text variant="body-sm/medium" color="text-default" aria-hidden>
      {label}
    </Text>

    <Switch label={label} hideLabel checked={isOn} onChange={onChange} />
  </Stack>
);

interface JoinSettingsCardProps {
  settings: JoinSettings;

  /** Some servers give everyone their nickname. */
  hasNickname: boolean;

  onChange: (settings: JoinSettings) => void;
}

/** What the user wants to be called and share in a server, before they join it. */
export const JoinSettingsCard = ({ settings, hasNickname, onChange }: JoinSettingsCardProps) => {
  const [isOpen, setOpen] = useState(false);
  const nicknameId = useId();
  const sharesActivity = useClientStore('userSettings', () => client.settings.get('showCurrentGame'));

  const change = (changes: Partial<JoinSettings>) => onChange({ ...settings, ...changes });

  return (
    <div className={clsx(styles.card, isOpen && styles.open)}>
      <Clickable className={styles.header} onClick={() => setOpen(!isOpen)}>
        <div className={styles.icon}>
          <SettingsIcon size="refresh_sm" />
        </div>

        <div className={styles.title}>
          <Text variant="body-sm/medium" color="text-default">
            {intl.string(t.ADVANCED_SERVER_JOIN_HEADER)}
          </Text>

          <Text variant="body-xs/medium" color="text-subtle">
            {intl.string(t.ADVANCED_SERVER_JOIN_LABEL)}
          </Text>
        </div>

        <div className={styles.caret}>
          <ChevronSmallRightIcon size="custom" width={20} height={20} color="currentColor" />
        </div>
      </Clickable>

      <div className={clsx(styles.content, hasNickname && styles.withNickname)}>
        {hasNickname && (
          <>
            <Stack gap={4}>
              <Text id={nicknameId} variant="body-sm/medium" color="text-default">
                {intl.string(t.SERVER_NICKNAME)}
              </Text>

              <TextInput
                aria-labelledby={nicknameId}
                placeholder={intl.string(t.FORM_PLACEHOLDER_USERNAME)}
                maxLength={MAX_NICKNAME_LENGTH}
                value={settings.nickname}
                onChange={(nickname) => change({ nickname })}
              />
            </Stack>

            <div className={styles.separator} />
          </>
        )}

        <SettingSwitch
          label={intl.string(t.ADVANCED_SERVER_JOIN_ALLOW_DMS)}
          isOn={settings.allowsDirectMessages}
          onChange={(allowsDirectMessages) => change({ allowsDirectMessages })}
        />

        <div className={styles.separator} />

        {sharesActivity && (
          <SettingSwitch
            label={intl.string(t.ADVANCED_SERVER_JOIN_SHOW_ACTIVITY_STATUS)}
            isOn={settings.showsActivity}
            onChange={(showsActivity) => change({ showsActivity })}
          />
        )}
      </div>
    </div>
  );
};
