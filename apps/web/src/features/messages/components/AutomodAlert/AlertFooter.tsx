import { AutomodAlertAction, Permissions, type Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem, ShieldIcon, TextButton } from 'discord-mana';
import { useLocation } from 'wouter';
import { messageModals } from '@/features/message-modals';
import { ModerationMenu } from '@/features/user-menu';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import type { AutomodAlertInfo } from '@/features/messages/lib/readAutomodAlert';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import { AlertRecord } from './AlertRecord';
import { DotList } from './DotList';
import { getNearestPath } from '@/shared/lib/routes';
import styles from './AlertFooter.module.css';

interface AlertFooterProps {
  alert: AutomodAlertInfo;
  message: Message;
}

/** What moderators can do about it, and what they did already. */
export const AlertFooter = ({ alert, message }: AlertFooterProps) => {
  const { guildId } = useMessageContext();
  const [, navigate] = useLocation();
  const canManage = usePermissions(message.channel_id).can(Permissions.ManageMessages);

  const { channelId, messageId, actions } = alert;
  const hasAction = (type: AutomodAlertAction) => actions.some((action) => action.type === type);
  const isCompleted = hasAction(AutomodAlertAction.SetCompleted);

  const run = (action: AutomodAlertAction) => {
    if (guildId) {
      void client.autoMod.runAlertAction(guildId, message.channel_id, message.id, action);
    }
  };

  const { openContextMenu, contextMenu } = useContextMenu(
    ({ onClose }) =>
      guildId && (
        <ModerationMenu
          user={message.author}
          guildId={guildId}
          onClose={onClose}
          alertItem={
            canManage && (
              <MenuItem
                id="mark-automod-alert-completed"
                label={intl.string(
                  isCompleted ? t.GUILD_AUTOMOD_ALERT_UNSET_COMPLETED : t.GUILD_AUTOMOD_ALERT_SET_COMPLETED,
                )}
                action={() => run(isCompleted ? AutomodAlertAction.UnsetCompleted : AutomodAlertAction.SetCompleted)}
              />
            )
          }
        />
      ),
  );

  const renderButton = (text: string, onClick: () => void) => (
    <TextButton variant="primary" textVariant="body-xs/normal" text={text} onClick={onClick} />
  );

  return (
    <div className={styles.footer}>
      <DotList>
        <div className={styles.action}>
          <ShieldIcon size="xs" color="var(--brand-500)" className={styles.shield} />

          <TextButton
            variant="primary"
            textVariant="body-xs/normal"
            text={intl.string(t.ACTIONS)}
            onClick={openContextMenu}
          />
        </div>

        {channelId && (
          <div className={styles.action}>
            {renderButton(intl.string(t.GUILD_AUTOMOD_JUMP_TO_SURROUNDING), () => {
              navigate(getNearestPath(guildId, channelId, message.id));
            })}
          </div>
        )}

        {guildId && (
          <div className={styles.action}>
            {renderButton(intl.string(t.GUILD_AUTOMOD_REPORT_ISSUES), () => {
              void messageModals.automodMistake.open({ guildId, alert: message });
            })}
          </div>
        )}

        {canManage && messageId && !hasAction(AutomodAlertAction.DeleteMessage) && (
          <div className={styles.action}>
            {renderButton(intl.string(t.GUILD_AUTOMOD_ALERT_DELETE_MEMBERS_MESSAGE), () => {
              run(AutomodAlertAction.DeleteMessage);
            })}
          </div>
        )}
      </DotList>

      <div className={styles.records}>
        {actions
          .toSorted((a, b) => b.type - a.type)
          .map((record) => (
            <AlertRecord key={record.type} record={record} guildId={guildId} />
          ))}
      </div>

      {contextMenu}
    </div>
  );
};
