import { getSnowflakeTime, type GuildJoinRequest, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { InfoItem, InfoList } from './InfoList';

const renderDate = (time: number) => (
  <Text variant="body-sm/normal" color="text-default">
    {intl.data.formatDate(time, { dateStyle: 'long' })}
  </Text>
);

/** How old the account and the application are. */
export const DateList = ({ user, request }: { user: User; request: GuildJoinRequest }) => (
  <InfoList title={intl.string(t.ACCOUNT)}>
    <InfoItem label={intl.string(t.GUILD_MEMBER_MOD_VIEW_DISCORD_JOIN_DATE)}>
      {renderDate(getSnowflakeTime(user.id))}
    </InfoItem>

    {request.created_at && (
      <InfoItem label={intl.string(t.MEMBER_SAFETY_APPLICATION_DATE_LABEL)}>
        {renderDate(Date.parse(request.created_at))}
      </InfoItem>
    )}
  </InfoList>
);
