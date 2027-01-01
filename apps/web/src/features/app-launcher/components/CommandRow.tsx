import { intl, t } from '@discord/i18n';
import { Button, ChevronSmallRightIcon, Clickable, Markdown, SendMessageIcon, Text } from 'discord-mana';
import { useState } from 'react';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import type { FoundCommand } from '@/features/app-launcher/lib/types';
import { sendCommand } from '@/features/commands';
import styles from './CommandRow.module.css';

/** A command of the app that's open. Without options it can be used right away. */
export const CommandRow = ({ command, section }: FoundCommand) => {
  const { channel, pick, close } = useLauncher();
  const [isSending, setIsSending] = useState(false);

  const send = async () => {
    setIsSending(true);

    if (await sendCommand(channel, command)) {
      close();
    } else {
      setIsSending(false);
    }
  };

  return (
    <Clickable className={styles.command} onClick={() => pick(command, section)}>
      <div className={styles.texts}>
        <Text variant="body-sm/semibold" color="text-strong">
          {command.displayName}
        </Text>

        <Text variant="body-xs/medium" color="text-muted" lineClamp={1}>
          <Markdown content={command.displayDescription} preset="embedTitleWithoutLinks" />
        </Text>
      </div>

      {command.options?.length ? (
        <ChevronSmallRightIcon />
      ) : (
        <Button
          variant="secondary"
          disabled={isSending}
          text={intl.string(t.SEND)}
          aria-label={intl.formatToPlainString(t.APP_LAUNCHER_SEND_COMMAND_ARIA_LABEL, {
            commandName: command.untranslatedName,
          })}
          icon={SendMessageIcon}
          iconPosition="end"
          onClick={(event) => {
            event.stopPropagation();
            void send();
          }}
        />
      )}
    </Clickable>
  );
};
