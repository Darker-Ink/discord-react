import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Checkbox, Stack, type ModalRenderProps } from 'discord-mana';
import { helpArticle } from '@/shared/lib/helpArticle';
import { FormModal } from '@/features/modals';
import styles from './DiscoveryRulesModal.module.css';

const RULES = [
  {
    title: t.SERVER_DISCOVERY_RULES_HEALTHY_ENV_HEADING,
    description: t.SERVER_DISCOVERY_RULES_HEALTHY_ENV_DESCRIPTION,
  },
  {
    title: t.SERVER_DISCOVERY_RULES_SEXUAL_CONTENT_HEADING,
    description: t.SERVER_DISCOVERY_RULES_SEXUAL_CONTENT_DESCRIPTION,
  },
  {
    title: t.SERVER_DISCOVERY_RULES_COMPLY_GUIDELINES_2,
    description: t.SERVER_DISCOVERY_RULES_COMPLY_GUIDELINES_DESCRIPTION,
  },
];

const openArticle = (id: string) => () => void window.open(helpArticle(id), '_blank', 'noopener');

interface DiscoveryRulesModalProps extends ModalRenderProps {
  onConfirm: () => unknown;
}

/** What to agree to before a server is listed in Discovery. */
export const DiscoveryRulesModal = ({ onConfirm, ...modalProps }: DiscoveryRulesModalProps) => {
  const [accepted, setAccepted] = useState(() => RULES.map(() => false));

  return (
    <FormModal
      {...modalProps}
      title={intl.string(t.SERVER_DISCOVERY_AGREE_TO_RULES)}
      subtitle={intl.format(t.JOIN_RULES_DISCOVERABLE_RULES_BODY_WITH_LINKS, {
        onCommunityGuidelinesClick: openArticle(HelpArticle.CommunityGuidelines),
        onDiscoveryGuidelinesClick: openArticle(HelpArticle.DiscoveryGuidelines),
      })}
      submitText={intl.string(t.JOIN_RULES_NOTICE_DISCOVERY_LIST)}
      cancelText={null}
      canSubmit={accepted.every(Boolean)}
      onSubmit={onConfirm}
    >
      <Stack gap={8}>
        {RULES.map(({ title, description }, index) => (
          <div key={index} className={styles.rule}>
            <Checkbox
              label={intl.string(title)}
              description={intl.string(description)}
              checked={accepted[index]}
              onChange={(checked) => setAccepted(accepted.with(index, checked))}
            />
          </div>
        ))}
      </Stack>
    </FormModal>
  );
};
