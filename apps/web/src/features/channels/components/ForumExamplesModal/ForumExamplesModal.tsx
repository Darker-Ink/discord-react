import { intl, t } from '@discord/i18n';
import { BaseModal, ModalActionBar, ModalBody, ModalHeader, type ModalRenderProps } from 'discord-mana';
import { FORUM_EXAMPLES } from '@/features/channels/lib/forumExamples';
import { UnderlineTabs } from '@/shared/components/UnderlineTabs';
import { ForumExamplePreview } from './ForumExamplePreview';

/** What forums look like, for people who never made one. */
export const ForumExamplesModal = ({ transitionState, onClose }: ModalRenderProps) => {
  const title = intl.string(t.FORUM_UPSELL_MODAL_HEADER);

  const tabs = FORUM_EXAMPLES.map((example) => ({
    id: example.id,
    label: intl.string(example.name),
    panel: () => <ForumExamplePreview example={example} />,
  }));

  return (
    <BaseModal transitionState={transitionState} onClose={onClose} size="xxl" aria-label={title}>
      <ModalHeader title={title} subtitle={intl.string(t.FORUM_UPSELL_MODAL_BODY)} />

      <ModalBody>
        <UnderlineTabs tabs={tabs} />
      </ModalBody>

      <ModalActionBar actions={[{ text: intl.string(t.GOT_IT), variant: 'primary', onClick: onClose }]} />
    </BaseModal>
  );
};
