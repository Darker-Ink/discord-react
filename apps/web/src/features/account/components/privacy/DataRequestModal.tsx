import { DATA_REQUEST_PARTS, type DataRequestPart } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CheckboxGroup, Modal, type ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { helpArticle } from '@/shared/lib/helpArticle';

const CONTENTS_ARTICLE = '360004957991';

const LABELS = {
  Account: t.HARVEST_BACKEND_USERS,
  Analytics: t.HARVEST_BACKEND_ANALYTICS,
  Activities: t.HARVEST_BACKEND_ACTIVITIES,
  Ads: t.HARVEST_BACKEND_ADS,
  Messages: t.HARVEST_BACKEND_MESSAGES,
  Servers: t.HARVEST_BACKEND_GUILDS,
  Zendesk: t.HARVEST_BACKEND_ZENDESK,
} satisfies Record<DataRequestPart, unknown>;

interface DataRequestModalProps extends ModalRenderProps {
  onConfirm: (parts: DataRequestPart[]) => void;
}

/** What a copy of the user's data should have in it. */
export const DataRequestModal = ({ onConfirm, transitionState, onClose }: DataRequestModalProps) => {
  const [parts, setParts] = useState<DataRequestPart[]>([]);
  const [hasError, setError] = useState(false);

  const submit = () => {
    if (parts.length === 0) {
      setError(true);

      return;
    }

    onConfirm(DATA_REQUEST_PARTS.filter((part) => parts.includes(part)));
    onClose();
  };

  return (
    <Modal
      title={intl.string(t.DATA_PRIVACY_CONTROLS_REQUEST_DATA_MODAL_TITLE)}
      subtitle={intl.format(t.DATA_PRIVACY_CONTROLS_REQUEST_DATA_MODAL_WEB_NOTE, {
        helpdeskArticle: helpArticle(CONTENTS_ARTICLE),
      })}
      transitionState={transitionState}
      onClose={onClose}
      actions={[
        {
          text: intl.string(t.DATA_PRIVACY_CONTROLS_REQUEST_DATA_MODAL_CANCEL),
          variant: 'secondary',
          onClick: onClose,
        },
        {
          text: intl.string(t.DATA_PRIVACY_CONTROLS_REQUEST_DATA_MODAL_CONFIRM),
          variant: 'primary',
          onClick: submit,
        },
      ]}
    >
      <CheckboxGroup
        options={DATA_REQUEST_PARTS.map((part) => ({ value: part, label: intl.string(LABELS[part]) }))}
        selectedValues={parts}
        errorMessage={hasError ? intl.string(t.DATA_PRIVACY_CONTROLS_REQUEST_DATA_FAILURE_SELECT_ONE) : undefined}
        onChange={(values) => {
          setParts(values as DataRequestPart[]);
          setError((isShown) => isShown && values.length === 0);
        }}
      />
    </Modal>
  );
};
