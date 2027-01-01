import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ButtonColors, Field, Select } from 'discord-mana';
import widgetExample from '@/features/server-settings/assets/widget-example.svg';
import { widgetDraft } from '@/features/server-settings/pages/engagement/lib/engagementValues';
import { CopyField } from '@/shared/components/CopyField';
import { getChannelLabel } from '@/shared/lib/channels';
import { canInGuild, getGuild, getGuildChannels } from '@/shared/lib/guildData';
import { isCategory } from '@discord/core';
import styles from './WidgetDetails.module.css';

const NONE = 'none';
const INVITE_PERMISSIONS = Permissions.ViewChannel | Permissions.CreateInstantInvite;

const getApiUrl = (guildId: string) => `https://discord.com/api/guilds/${guildId}/widget.json`;

const getEmbedCode = (guildId: string) => {
  const url = `https://discord.com/widget?id=${guildId}&theme=dark`;

  return `<iframe src="${url}" width="350" height="500" allowtransparency="true" frameborder="0" sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"></iframe>`;
};

const getInviteChannels = (guildId: string, selectedId: string | null) => {
  const guild = getGuild(guildId);

  return getGuildChannels(guildId).filter((channel) => {
    return (
      !isCategory(channel) && (channel.id === selectedId || (guild && canInGuild(guild, INVITE_PERMISSIONS, channel)))
    );
  });
};

interface WidgetDetailsProps {
  guildId: string;
  channelId: string | null;
}

export const WidgetDetails = ({ guildId, channelId }: WidgetDetailsProps) => (
  <>
    <Select
      fullWidth
      selectionMode="single"
      label={intl.string(t.FORM_LABEL_INSTANT_INVITE_CHANNEL)}
      description={intl.string(t.FORM_HELP_INSTANT_INVITE_CHANNEL)}
      value={channelId ?? undefined}
      options={[
        { id: NONE, value: NONE, label: intl.string(t.NO_INSTANT_INVITE) },

        ...getInviteChannels(guildId, channelId).map((channel) => ({
          id: channel.id,
          value: channel.id,
          label: getChannelLabel(channel),
        })),
      ]}
      onSelectionChange={(id) => widgetDraft.change({ channel_id: id === NONE ? null : String(id) })}
    />

    <div className={styles.columns}>
      <div className={styles.column}>
        <Field label={intl.string(t.FORM_LABEL_SERVER_ID)}>
          <CopyField buttonColor={ButtonColors.PRIMARY} value={guildId} />
        </Field>
      </div>

      <div className={styles.column}>
        <Field label={intl.string(t.FORM_LABEL_JSON_API)}>
          <CopyField buttonColor={ButtonColors.PRIMARY} value={getApiUrl(guildId)} />
        </Field>
      </div>
    </div>

    <div className={styles.divider} />

    <div className={styles.columns}>
      <div className={styles.column}>
        <Field
          label={intl.string(t.FORM_LABEL_PREMADE_WIDGET)}
          description={intl.string(t.GUILD_SETTINGS_WIDGET_EMBED_HELP)}
        >
          <CopyField buttonColor={ButtonColors.PRIMARY} value={getEmbedCode(guildId)} />
        </Field>
      </div>

      <img className={styles.column} src={widgetExample} alt="" />
    </div>
  </>
);
