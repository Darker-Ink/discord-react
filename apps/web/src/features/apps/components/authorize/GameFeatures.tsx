import { HelpArticle, type Application } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChatSmileIcon, FriendsIcon, GameControllerIcon, Heading, SettingsIcon, Text } from 'discord-mana';
import { isSocialLayer, Scope } from '@/features/apps/lib/scopes';
import { isParentApp } from '@/shared/lib/applications';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './GameFeatures.module.css';

interface GameFeaturesProps {
  application: Application;
  scopes: string[];
}

const MAX_FRIENDS = 1000;

const GAME = {
  heading: t.AUTHORIZE_EDUCATION_SOCIAL_LAYER_HEADING,
  friends: t.AUTHORIZE_EDUCATION_SOCIAL_LAYER_FRIENDS,
  messaging: t.AUTHORIZE_EDUCATION_SOCIAL_LAYER_MESSAGING,
  activity: t.AUTHORIZE_EDUCATION_SOCIAL_LAYER_ACTIVITY,
  promotions: t.AUTHORIZE_EDUCATION_SOCIAL_LAYER_PROMOTIONS,
};

const PUBLISHER = {
  heading: t.AUTHORIZE_EDUCATION_SOCIAL_LAYER_HEADING_PUBLISHER,
  friends: t.AUTHORIZE_EDUCATION_SOCIAL_LAYER_FRIENDS_PUBLISHER,
  messaging: t.AUTHORIZE_EDUCATION_SOCIAL_LAYER_MESSAGING_PUBLISHER,
  activity: t.AUTHORIZE_EDUCATION_SOCIAL_LAYER_ACTIVITY_PUBLISHER,
  promotions: t.AUTHORIZE_EDUCATION_SOCIAL_LAYER_PROMOTIONS_PUBLISHER,
};

/** What a game does with Discord, for games that use it for their friends list. */
export const GameFeatures = ({ application, scopes }: GameFeaturesProps) => {
  if (!isSocialLayer(scopes)) {
    return null;
  }

  const messages = isParentApp(application) ? PUBLISHER : GAME;

  const features = [
    { icon: FriendsIcon, text: intl.formatToPlainString(messages.friends, { maxFriends: MAX_FRIENDS }) },
    ...(scopes.includes(Scope.SocialLayer) ? [{ icon: ChatSmileIcon, text: intl.string(messages.messaging) }] : []),
    { icon: GameControllerIcon, text: intl.string(messages.activity) },
    { icon: SettingsIcon, text: intl.string(messages.promotions) },
  ];

  return (
    <div className={styles.features}>
      <Heading variant="heading-xs/medium" color="text-default">
        {intl.format(messages.heading, {
          applicationName: application.name,
          learnMoreURL: helpArticle(HelpArticle.SocialLayerConnections),
        })}
      </Heading>

      {features.map(({ icon: Icon, text }) => (
        <div key={text} className={styles.feature}>
          <Icon className={styles.icon} color="currentColor" />

          <Text variant="body-md/normal" className={styles.text}>
            {text}
          </Text>
        </div>
      ))}
    </div>
  );
};
