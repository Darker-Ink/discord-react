import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronSmallRightIcon, Clickable, Heading, LinkExternalSmallIcon, Text } from 'discord-mana';
import type { LinkElement, ReportElement, ReportNode } from '@/features/users/lib/report/reportMenu';
import styles from './ReportLists.module.css';

interface ReportChoicesProps {
  node: ReportNode;
  onChoose: (nodeId: number, text: string) => void;
}

const isShownLink = (element: ReportElement): element is LinkElement => {
  return element.type === 'external_link' && element.data.is_localized;
};

/** The steps to go on with, and pages to read, in one list. */
export const ReportChoices = ({ node, onChoose }: ReportChoicesProps) => {
  const links = node.elements.filter(isShownLink);

  if (node.children.length === 0 && links.length === 0) {
    return null;
  }

  return (
    <div className={styles.lists}>
      {node.children.length > 0 && (
        <div>
          {node.children.map(([text, nodeId]) => (
            <Clickable key={`${nodeId}-${text}`} className={styles.item} onClick={() => onChoose(nodeId, text)}>
              <Text className={styles.choice} variant="body-md/normal">
                {text}
              </Text>

              <ChevronSmallRightIcon size="md" color="currentColor" className={styles.icon} />
            </Clickable>
          ))}
        </div>
      )}

      {links.length > 0 && (
        <div>
          {!links.some((link) => link.data.is_header_hidden) && (
            <Heading className={styles.title} variant="heading-xs/medium" color="text-default">
              {intl.string(t.LEARN_MORE)}
            </Heading>
          )}

          {links.map(({ data }) => (
            <Clickable
              key={data.url}
              tag="a"
              role="link"
              href={data.url}
              target="_blank"
              rel="noreferrer noopener"
              className={clsx(styles.item, styles.link)}
            >
              <div className={styles.text}>
                <Text variant="body-md/normal">{data.link_text}</Text>

                {data.link_description && (
                  <Text variant="body-md/normal" color="text-muted">
                    {data.link_description}
                  </Text>
                )}
              </div>

              <LinkExternalSmallIcon
                size="custom"
                width={24}
                height={24}
                color="currentColor"
                className={styles.icon}
              />
            </Clickable>
          ))}
        </div>
      )}
    </div>
  );
};
