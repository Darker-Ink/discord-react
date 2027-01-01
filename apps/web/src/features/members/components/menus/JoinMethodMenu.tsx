import { JoinSource, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  ChevronSmallLeftIcon,
  ChevronSmallRightIcon,
  Menu,
  MenuControlItem,
  MenuGroup,
  MenuItem,
  MenuRadioItem,
  MenuSearchControl,
  MenuSeparator,
  Text,
} from 'discord-mana';
import { useState } from 'react';
import { useInviteCodes } from '@/features/members/hooks/useInviteCodes';
import { useMemberSearch } from '@/features/members/hooks/useMemberSearch';
import { getJoinSourceName, JoinSourceIcon } from '@/shared/components/JoinMethod';
import { client } from '@/shared/lib/client';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import styles from './JoinMethodMenu.module.css';

/** The ways to join without one of the server's invites. */
const OTHER_SOURCES = [
  JoinSource.Discovery,
  JoinSource.VanityUrl,
  JoinSource.Bot,
  JoinSource.Hub,
  JoinSource.ManualVerification,
  JoinSource.LinkedChannel,
];

const SourceLabel = ({ source, text }: { source: number; text: string }) => (
  <div className={styles.label}>
    <JoinSourceIcon source={source} size={16} />
    <Text variant="body-sm/medium">{text}</Text>
  </div>
);

/** With which invite, or how else, someone has to have joined. */
export const JoinMethodMenu = ({ guild, onClose }: { guild: Guild; onClose: () => void }) => {
  const [isOther, setIsOther] = useState(false);
  const { inviteCode, joinSource } = useMemberSearch(guild.id).filters;
  const hidesInvites = useStreamerMode('hidesInvites');
  const codes = useInviteCodes(guild.id);
  const vanityCode = hidesInvites ? null : guild.vanity_url_code;

  const pickCode = (code: string | null) => {
    void client.memberSearch.setFilters(guild.id, { inviteCode: code?.trim() || null, joinSource: null });
  };

  const pickSource = (source: number) => {
    void client.memberSearch.setFilters(guild.id, {
      inviteCode: null,
      joinSource: source === joinSource ? null : source,
    });

    setIsOther(false);
  };

  return (
    <Menu
      navId="members-table-join-method-menu"
      aria-label={intl.string(t.MEMBER_SAFETY_JOIN_METHOD_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      {isOther ? (
        <MenuGroup>
          <MenuItem
            id="back"
            dontCloseOnAction
            leadingAccessory={{ type: 'icon', icon: ChevronSmallLeftIcon }}
            label={intl.string(t.MEMBER_SAFETY_JOIN_TYPE_FILTER_NAME)}
            action={() => setIsOther(false)}
          />

          {OTHER_SOURCES.map((source) => (
            <MenuRadioItem
              key={source}
              id={`join-source-type-option-${source}`}
              group="join-source-type-options"
              void_label={<SourceLabel source={source} text={getJoinSourceName(source, vanityCode)} />}
              checked={joinSource === source}
              action={() => pickSource(source)}
            />
          ))}
        </MenuGroup>
      ) : (
        <MenuGroup>
          <MenuControlItem
            id="members-table-invite-code-search"
            control={(props, ref) => (
              <MenuSearchControl
                {...props}
                ref={ref}
                query={inviteCode ?? ''}
                onChange={pickCode}
                placeholder={intl.string(t.MEMBER_SAFETY_INVITE_CODE_SEARCH_PLACEHOLDER)}
              />
            )}
          />

          <MenuSeparator />

          <MenuRadioItem
            id="join-source-type-option-all"
            group="join-source-type-options"
            label={intl.string(t.GUILD_SETTINGS_FILTER_ALL)}
            checked={inviteCode === null && joinSource === null}
            action={() => pickCode(null)}
          />

          {!hidesInvites &&
            codes.map((code) => (
              <MenuRadioItem
                key={code}
                id={`join-source-type-option-${code}`}
                group="join-source-type-options"
                void_label={<SourceLabel source={JoinSource.Invite} text={code} />}
                checked={inviteCode === code}
                action={() => pickCode(code)}
              />
            ))}

          <MenuSeparator />

          <MenuItem
            id="other-join-methods"
            dontCloseOnAction
            label={intl.string(t.MEMBER_SAFETY_JOIN_TYPE_FILTER_NAME)}
            subtext={joinSource === null ? undefined : getJoinSourceName(joinSource, vanityCode)}
            trailingIndicator={{ type: 'icon', icon: ChevronSmallRightIcon }}
            action={() => setIsOther(true)}
          />
        </MenuGroup>
      )}
    </Menu>
  );
};
