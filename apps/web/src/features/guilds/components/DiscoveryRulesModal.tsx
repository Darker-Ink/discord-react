import { useState } from 'react';
import { Anchor, Checkbox, Stack, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './DiscoveryRulesModal.module.css';

const RULES = [
  {
    title: 'Foster a healthy and positive environment',
    description:
      'Create a welcoming space where harassment, toxicity, and illegal activity is not promoted or tolerated.',
  },
  {
    title: 'Do not host graphic or sexual content',
    description: 'All server content must be appropriate for ages 13+.',
  },
  {
    title: "Comply with Discord's Community Guidelines and Discovery Guidelines",
    description:
      'Violating our policies may result in penalties against your server, including removal from Discovery.',
  },
];

interface DiscoveryRulesModalProps extends ModalRenderProps {
  onConfirm: () => unknown;
}

/** What to agree to before a server is listed in Discovery. */
export const DiscoveryRulesModal = ({ onConfirm, ...modalProps }: DiscoveryRulesModalProps) => {
  const [accepted, setAccepted] = useState(() => RULES.map(() => false));

  return (
    <FormModal
      {...modalProps}
      title="Agree to rules"
      subtitle={
        <>
          Before you can list your server on Discovery, you must agree to rules to help keep Server Discovery safe for
          everyone. See Discord's{' '}
          <Anchor href={helpArticle('360035969312')} target="_blank">
            Community Guidelines
          </Anchor>{' '}
          and{' '}
          <Anchor href={helpArticle('4409308485271')} target="_blank">
            Discovery Guidelines
          </Anchor>{' '}
          for more information.
        </>
      }
      submitText="List on Discovery"
      cancelText={null}
      canSubmit={accepted.every(Boolean)}
      onSubmit={onConfirm}
    >
      <Stack gap={8}>
        {RULES.map(({ title, description }, index) => (
          <div key={title} className={styles.rule}>
            <Checkbox
              label={title}
              description={description}
              checked={accepted[index]}
              onChange={(checked) => setAccepted(accepted.with(index, checked))}
            />
          </div>
        ))}
      </Stack>
    </FormModal>
  );
};
