import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  BotTag,
  CheckmarkLargeIcon,
  ChevronSmallRightIcon,
  CircleInformationIcon,
  Clickable,
  Text,
  Tooltip,
} from 'discord-mana';
import { connectService } from '@/features/account';
import { useGameAccount } from '@/features/linked-roles/hooks/useGameAccount';
import { isOfficialApp } from '@/features/linked-roles/lib/officialApps';
import { GAME_ACCOUNT, type RequirementGroup } from '@/features/linked-roles/lib/requirementGroups';
import { describeRequirement } from '@/features/linked-roles/lib/requirementTexts';
import { LINK_ACTIONS } from '@/features/links';
import { useShownPlatform } from '@/features/settings/pages/connected-apps/hooks/useShownPlatform';
import { getPlatform } from '@/features/settings/pages/connected-apps/lib/platforms';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { isVerifiedBot } from '@/shared/lib/isVerifiedBot';
import { OfficialAppMark } from './OfficialAppMark';
import styles from './RequirementCard.module.css';

interface RequirementCardProps {
  group: RequirementGroup;

  /** It was connected, and still isn't enough. */
  hasFailed: boolean;

  onConnect: () => void;
}

/** Roles ask for League of Legends with its old name. */
const getServiceType = (type: string) => (type === 'leagueoflegends' ? 'riotgames' : type);

/** An account that the role needs, with what's asked of it. A press connects it. */
export const RequirementCard = ({ group: { first, rules, isMet }, hasFailed, onConnect }: RequirementCardProps) => {
  const { connection_type: type, application: app } = first;
  const isGame = type === GAME_ACCOUNT;
  const service = useShownPlatform(type);
  const platform = getPlatform(type);
  const linkGameAccount = useGameAccount(first);
  const isOfficial = isOfficialApp(app?.id);

  // Discord's own apps don't show for games.
  if (isGame && isOfficial) {
    return null;
  }

  const isClosed = isGame ? !linkGameAccount : platform !== undefined && (platform.isLegacy || !platform.canBeAdded);
  const isLocked = isMet || isClosed;

  const connect = () => {
    onConnect();

    if (isGame) {
      linkGameAccount?.();
    } else if (app?.role_connections_verification_url) {
      LINK_ACTIONS.openLink(app.role_connections_verification_url);
    } else if (platform) {
      void connectService(getServiceType(type));
    }
  };

  const getHint = () => {
    if (platform?.isLegacy) {
      return intl.formatToPlainString(t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_PLATFORM_DEPRECATED, {
        platformName: platform.name,
      });
    }

    return type === 'steam' ? intl.string(t.CONNECTIONS_STEAM_TOOLTIP) : null;
  };

  const hint = getHint();

  const renderState = () => {
    if (isMet) {
      return <CheckmarkLargeIcon size="custom" width={20} height={20} color="var(--text-feedback-positive)" />;
    }

    if (hasFailed && !isGame) {
      return (
        <Text variant="body-md/medium" color="text-link" className={styles.retry}>
          {intl.string(t.RETRY)}
        </Text>
      );
    }

    if (isClosed) {
      return (
        <Text variant="body-md/medium" color="text-muted">
          {intl.string(t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_PLATFORM_DISABLED)}
        </Text>
      );
    }

    return <ChevronSmallRightIcon size="custom" width={24} height={24} color="var(--interactive-text-default)" />;
  };

  return (
    <Clickable
      className={clsx(styles.card, { [styles.met!]: isMet, [styles.closed!]: isClosed })}
      onClick={isLocked ? undefined : connect}
    >
      {!isMet && hasFailed && !isGame && (
        <div className={styles.notMet}>
          <Text variant="body-xs/normal" color="text-overlay-light">
            {intl.string(t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_REQUIREMENTS_NOT_MET)}
          </Text>
        </div>
      )}

      {platform && <img className={styles.logo} src={service.icon} alt="" />}
      {app?.bot && <UserAvatar user={app.bot} />}

      <div className={styles.texts}>
        <div className={styles.name}>
          <Text variant="body-md/medium" color="text-strong">
            {platform?.name ?? app?.name}
          </Text>

          {isOfficial && <OfficialAppMark />}
          {app?.bot && !isOfficial && <BotTag className={styles.tag} verified={isVerifiedBot(app.bot)} />}

          {hint && (
            <Tooltip text={hint}>
              <CircleInformationIcon size="xs" color="var(--text-feedback-warning)" />
            </Tooltip>
          )}
        </div>

        {rules.map((rule) => {
          const text = describeRequirement(rule);

          return (
            text && (
              <Text
                key={rule.connection_metadata_field}
                variant="body-xs/normal"
                color={rule.result ? 'text-default' : 'text-feedback-critical'}
                className={styles.rule}
              >
                {text}
              </Text>
            )
          );
        })}

        {isGame && isClosed && !isMet && (
          <Text variant="body-xs/normal" color="text-muted">
            {intl.string(t.CONNECTIONS_IDENTITY_LINK_THROUGH_GAME)}
          </Text>
        )}
      </div>

      {renderState()}
    </Clickable>
  );
};
