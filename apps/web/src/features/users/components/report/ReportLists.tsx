import { intl, t } from '@discord/i18n';
import { ChevronSmallRightIcon, Clickable, Heading, LinkExternalSmallIcon, Stack, Text } from 'discord-mana';
import type { LinkElement, ReportNode } from '@/features/users/lib/report/reportMenu';
import styles from './ReportLists.module.css';

interface ReportChoicesProps {
  node: ReportNode;
  onChoose: (nodeId: number, text: string) => void;
}

export const ReportChoices = ({ node, onChoose }: ReportChoicesProps) => (
  <div className={styles.list}>
    {node.children.map(([text, nodeId]) => (
      <Clickable key={`${nodeId}-${text}`} className={styles.item} onClick={() => onChoose(nodeId, text)}>
        <Text className={styles.text} variant="body-md/normal">
          {text}
        </Text>

        <ChevronSmallRightIcon size="md" color="currentColor" className={styles.icon} />
      </Clickable>
    ))}
  </div>
);

export const ReportLinks = ({ node }: { node: ReportNode }) => {
  const links = node.elements.filter((element): element is LinkElement => {
    return element.type === 'external_link' && element.data.is_localized;
  });

  if (links.length === 0) {
    return null;
  }

  return (
    <Stack gap={8}>
      {!links.some((link) => link.data.is_header_hidden) && (
        <Heading variant="heading-xs/medium" color="text-default">
          {intl.string(t.LEARN_MORE)}
        </Heading>
      )}

      <div className={styles.list}>
        {links.map(({ data }) => (
          <Clickable
            key={data.url}
            tag="a"
            role="link"
            href={data.url}
            target="_blank"
            rel="noreferrer noopener"
            className={styles.item}
          >
            <div className={styles.text}>
              <Text variant="body-md/normal">{data.link_text}</Text>

              {data.link_description && (
                <Text variant="body-md/normal" color="text-muted">
                  {data.link_description}
                </Text>
              )}
            </div>

            <LinkExternalSmallIcon size="sm" color="currentColor" className={styles.icon} />
          </Clickable>
        ))}
      </div>
    </Stack>
  );
};
