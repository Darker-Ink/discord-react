import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import clsx from 'clsx';
import { Button, Heading, Stack, Text } from 'discord-mana';
import type { HotlineElement } from '@/features/users/lib/report/reportMenu';
import styles from './ReportHotline.module.css';
import { ReportMarkdown } from './ReportMarkdown';

/** A number to text for help. */
export const ReportHotline = ({ element: { data } }: { element: HotlineElement }) => {
  const [isCopied, setIsCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(data.sms);
    setIsCopied(true);
  };

  if (!data.is_localized) {
    return null;
  }

  return (
    <Stack gap={8}>
      <Heading variant="heading-xs/semibold" color="text-default">
        {data.title}
      </Heading>

      <Text variant="body-sm/normal">
        <ReportMarkdown text={data.body} />
      </Text>

      <div className={clsx(styles.number, { [styles.copied]: isCopied })}>
        <Text variant="body-md/normal">{data.sms}</Text>

        <Button
          size="sm"
          variant="secondary"
          text={intl.string(isCopied ? t.COPIED : t.COPY)}
          onClick={() => void copy()}
        />
      </div>
    </Stack>
  );
};
