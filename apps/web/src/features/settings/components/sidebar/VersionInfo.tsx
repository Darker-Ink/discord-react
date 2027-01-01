import { intl, t } from '@discord-react/intl';
import { Clickable, HiddenVisually, Text } from 'discord-mana';
import { useId } from 'react';
import { CopyTooltip } from '@/shared/components/CopyTooltip';
import { clientVersion } from '@/shared/lib/clientProperties';
import styles from './VersionInfo.module.css';

const getParts = () => {
  const { channel, build } = clientVersion;
  const commit = import.meta.env.COMMIT;

  return [
    `${channel} ${build}${commit && ` (${commit})`}`,
    ...(window.desktop ? [`Electron ${window.desktop.versions.electron}`] : []),
  ];
};

/** The version of Discord that the client acts as, and our own commit. Copies them. */
export const VersionInfo = () => {
  const descriptionId = useId();
  const parts = getParts();
  const hint = intl.string(t.COPY_VERSION);

  return (
    <>
      <CopyTooltip value={parts.join(' ')} text={hint}>
        {(copyProps) => (
          <Clickable {...copyProps} aria-describedby={descriptionId} className={styles.button}>
            <div>
              {parts.map((part) => (
                <Text key={part} tag="span" variant="footnote/normal" color="text-muted" className={styles.part}>
                  {part}
                </Text>
              ))}
            </div>
          </Clickable>
        )}
      </CopyTooltip>

      <HiddenVisually id={descriptionId}>{hint}</HiddenVisually>
    </>
  );
};
