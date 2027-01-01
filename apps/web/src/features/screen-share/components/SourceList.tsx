import type { ScreenSource, ScreenSourceKind } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BrowserIcon, Button, ScreenIcon, Spinner, Text } from 'discord-mana';
import { useScreenSources } from '@/features/screen-share/hooks/useScreenSources';
import styles from './SourceList.module.css';
import { SourceTile } from './SourceTile';

const SourceIcon = ({ source: { kind, icon } }: { source: ScreenSource }) => {
  if (kind === 'screen') {
    return <ScreenIcon size="xs" />;
  }

  return icon ? <img className={styles.icon} src={icon} alt="" /> : <BrowserIcon size="xs" />;
};

const NoAccess = () => (
  <div className={styles.center}>
    <Text className={styles.noAccess} variant="body-md/normal" color="text-feedback-critical">
      {intl.string(t.NO_SCREEN_RECORDING_ACCESS)}
      <br />
      {intl.string(t.ENABLE_PRIVACY_ACCESS)}
    </Text>

    <Button text={intl.string(t.DEVICE_SETTINGS)} onClick={() => window.desktop?.screens.openSettings()} />
  </div>
);

interface SourceListProps {
  kind: ScreenSourceKind;
  onSelect: (source: ScreenSource) => void;
}

/** The user's screens or windows. */
export const SourceList = ({ kind, onSelect }: SourceListProps) => {
  const { sources, hasAccess } = useScreenSources(true);

  if (!hasAccess) {
    return <NoAccess />;
  }

  if (!sources) {
    return (
      <div className={styles.center}>
        <Spinner />
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {sources
        .filter((source) => source.kind === kind)
        .map((source) => (
          <SourceTile
            key={source.id}
            name={source.name}
            preview={source.preview}
            icon={<SourceIcon source={source} />}
            action={intl.string(t.GO_LIVE_SOURCE_HOVER_CTA)}
            onClick={() => onSelect(source)}
          />
        ))}
    </div>
  );
};
