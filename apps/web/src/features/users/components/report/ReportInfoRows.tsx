import { EyeSlashIcon, Heading, MicrophoneWarningIcon, Stack, Text, VoiceNormalIcon } from 'discord-mana';
import type { InfoRowsElement } from '@/features/users/lib/report/reportMenu';
import styles from './ReportInfoRows.module.css';
import { ReportMarkdown } from './ReportMarkdown';

const ICONS: Record<string, typeof EyeSlashIcon | undefined> = {
  eye_slash: EyeSlashIcon,
  microphone_warning: MicrophoneWarningIcon,
  voice: VoiceNormalIcon,
};

export const ReportInfoRows = ({ element: { data } }: { element: InfoRowsElement }) =>
  data.is_localized && (
    <Stack gap={8}>
      <Heading variant="heading-xs/medium" color="text-default">
        {data.header}
      </Heading>

      <ul className={styles.rows}>
        {data.rows.map(({ icon, title, description }) => {
          const Icon = ICONS[icon];

          return (
            <li key={title} className={styles.row}>
              {Icon && <Icon size="sm" color="currentColor" className={styles.icon} />}

              <div className={styles.text}>
                <Text variant="body-sm/medium" color="text-strong">
                  {title}
                </Text>

                <Text variant="body-xs/medium" color="text-muted">
                  {description}
                </Text>
              </div>
            </li>
          );
        })}
      </ul>

      <Text className={styles.footer} variant="body-xs/normal" color="text-muted">
        <ReportMarkdown text={data.footer} />
      </Text>
    </Stack>
  );
