import { clsx } from 'clsx';
import { Heading, Stack, Text, type IconProps } from 'discord-mana';
import type { ComponentType, ReactNode } from 'react';
import type { ServiceLook } from '@/features/server-settings/pages/integrations/lib/services';
import styles from './IntegrationInfo.module.css';

export type IntegrationIcon = ComponentType<IconProps<'color'>>;

export interface IntegrationDetail {
  icon?: IntegrationIcon;
  text: ReactNode;
}

export interface IntegrationInfoProps {
  name: string;
  description?: string;
  details?: IntegrationDetail[];
  icon?: IntegrationIcon;
  image?: string;

  /** Shows the white logo of Twitch or YouTube on its color. */
  service?: ServiceLook;

  /** Above everything else in its section. */
  isHeader?: boolean;

  children?: ReactNode;
}

/** The picture, name and details of an integration. */
export const IntegrationInfo = ({
  name,
  description,
  details,
  icon: Icon,
  image,
  service,
  isHeader = false,
  children,
}: IntegrationInfoProps) => (
  <Stack direction="horizontal" gap={16} fullWidth>
    {image && <img src={image} alt="" className={styles.picture} />}

    {Icon && (
      <div className={styles.picture}>
        <Icon size="md" color="currentColor" className={styles.icon} />
      </div>
    )}

    {service && (
      <div className={styles.picture} style={{ backgroundColor: service.color }}>
        <img src={service.logo} alt="" width={28} height={28} />
      </div>
    )}

    <Stack justify="center">
      <Stack gap={0}>
        <Heading
          variant={isHeader ? 'heading-xl/semibold' : 'heading-sm/medium'}
          className={clsx(styles.name, isHeader && styles.isHeader)}
        >
          {name}
        </Heading>

        {description && (
          <Text variant="body-sm/normal" color="text-default">
            {description}
          </Text>
        )}

        <Stack direction="horizontal">
          {details?.map(({ icon: DetailIcon, text }, index) => (
            <div key={index} className={clsx(styles.detail, isHeader && styles.isHeaderDetail)}>
              {DetailIcon && <DetailIcon size="xs" color="currentColor" className={styles.detailIcon} />}

              <Text variant="body-xs/normal" color="text-default">
                {text}
              </Text>
            </div>
          ))}
        </Stack>
      </Stack>

      {children}
    </Stack>
  </Stack>
);
