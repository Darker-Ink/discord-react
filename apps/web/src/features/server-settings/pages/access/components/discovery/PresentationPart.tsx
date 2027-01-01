import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, FocusRing, TextArea } from 'discord-mana';
import { useDiscoveryValues } from '@/features/server-settings/pages/access/hooks/useDiscoveryValues';
import { ImageInput } from '@/shared/components/ImageUpload';
import { DiscoveryCard } from './DiscoveryCard';
import styles from './DiscoveryPart.module.css';
import { PartLabel, PartTitle } from './PartTitle';

/** The picture and the description, next to the card that they're on. */
export const PresentationPart = () => {
  const { guild, discovery, change } = useDiscoveryValues();

  return (
    <div className={styles.columns}>
      <div className={styles.part}>
        <PartTitle
          title={intl.string(t.PROFILE)}
          description={intl.string(t.JOIN_RULES_DISCOVERABLE_PROFILE_DESCRIPTION)}
        />

        <div>
          <PartLabel
            text={intl.string(t.JOIN_RULES_DISCOVERABLE_BANNER)}
            description={intl.string(t.JOIN_RULES_DISCOVERABLE_BANNER_DESCRIPTION)}
          />

          <div className={styles.buttons}>
            <FocusRing within>
              <div className={styles.upload}>
                <Button size="sm" variant="secondary" text={intl.string(t.UPLOAD)} tabIndex={-1} />
                <ImageInput aria-label={intl.string(t.UPLOAD)} onChange={(splash) => change({ splash })} />
              </div>
            </FocusRing>

            {discovery.splash !== null && (
              <Button
                size="sm"
                variant="critical-secondary"
                text={intl.string(t.REMOVE)}
                onClick={() => change({ splash: null })}
              />
            )}
          </div>
        </div>

        <div>
          <PartLabel
            text={intl.string(t.DESCRIPTION)}
            description={intl.string(t.JOIN_RULES_DISCOVERABLE_BIO_DESCRIPTION)}
            isRequired
          />

          <div className={styles.control}>
            <TextArea
              label={intl.string(t.DESCRIPTION)}
              hideLabel
              placeholder={intl.string(t.SERVER_DESCIPTION_EMPTY)}
              maxLength={MaxLength.GuildDescription}
              value={discovery.description ?? ''}
              onChange={(description) => change({ description })}
            />
          </div>
        </div>
      </div>

      <DiscoveryCard guild={guild} splash={discovery.splash} description={discovery.description} />
    </div>
  );
};
