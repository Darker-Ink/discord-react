import { intl, t } from '@discord/i18n';
import {
  ArrowSmallDownIcon,
  BaseModal,
  ModalActionBar,
  ModalBody,
  ModalHeader,
  Spinner,
  type ModalAction,
  type ModalRenderProps,
} from 'discord-mana';
import { useAuthorize, type Authorize } from '@/features/apps/hooks/useAuthorize';
import { useReadToEnd } from '@/features/apps/hooks/useReadToEnd';
import { getInstallTypes } from '@/features/apps/lib/installTypes';
import { Scope } from '@/features/apps/lib/scopes';
import type { AppRequest, AuthorizeResult } from '@/features/apps/lib/types';
import { AccessStep } from './AccessStep';
import styles from './AuthorizeModal.module.css';
import { InstallTypeStep } from './InstallTypeStep';

interface AuthorizeModalProps extends ModalRenderProps {
  request: AppRequest;

  /** After the user said yes or no. */
  onAnswer: (result: AuthorizeResult) => void;
}

const getLabel = ({ error, info, application }: Authorize) => {
  if (error) {
    return intl.string(t.ERROR);
  }

  return (info?.application ?? application)?.name ?? intl.string(t.LOADING);
};

const getActions = (authorize: Authorize, hasReadAll: boolean, onClose: () => void): ModalAction[] => {
  const { error, info, step, scopes, permissions, isPending, isBlocked } = authorize;

  if (error) {
    return [{ text: intl.string(t.CLOSE), onClick: onClose }];
  }

  if (!info) {
    return [];
  }

  const hasPermissionsStep = step === 'scopes' && scopes.includes(Scope.Bot) && permissions !== 0n;

  const isMissingFields =
    step === 'scopes' &&
    ((authorize.needsGuild && !authorize.guild) || (authorize.needsWebhook && !authorize.channelId));

  const goBack = () => (step === 'permissions' ? authorize.setStep('scopes') : authorize.pickType(null));

  const backAction: ModalAction =
    step === 'permissions' || authorize.canPickType
      ? { variant: 'secondary', text: intl.string(t.BACK), onClick: goBack }
      : {
          variant: 'secondary',
          text: intl.string(t.CANCEL),
          onClick: () => void authorize.answer(false, { isCanceled: true }),
        };

  if (!hasReadAll) {
    return [
      backAction,
      { text: intl.string(t.OAUTH2_KEEP_SCROLLING), icon: ArrowSmallDownIcon, disabled: true, loading: isPending },
    ];
  }

  const nextText = intl.string(hasPermissionsStep ? t.CONTINUE : t.AUTHORIZE);

  return [
    backAction,
    {
      text: isMissingFields ? intl.string(t.OAUTH2_MISSED_FIELDS) : nextText,
      loading: isPending,
      disabled: isMissingFields || isBlocked,
      onClick: () => (hasPermissionsStep ? authorize.setStep('permissions') : void authorize.answer(true)),
    },
  ];
};

/** Asks whether an app may have the access it wants, and where it should be added. */
export const AuthorizeModal = ({ request, onAnswer, onClose, ...modalProps }: AuthorizeModalProps) => {
  const authorize = useAuthorize({ request, onAnswer, onClose });
  const { endRef, hasReadAll } = useReadToEnd();
  const { error, info, application, isPickingType, pickType } = authorize;

  const renderContent = () => {
    if (isPickingType && application) {
      return <InstallTypeStep application={application} types={getInstallTypes(application)} onPick={pickType} />;
    }

    if (info) {
      return <AccessStep authorize={authorize} info={info} endRef={endRef} />;
    }

    return (
      <div className={styles.loading}>
        <Spinner className={styles.spinner} />
      </div>
    );
  };

  return (
    <BaseModal {...modalProps} aria-label={getLabel(authorize)} onClose={onClose}>
      <ModalHeader title={error ? intl.string(t.ERROR) : ''} subtitle={error ?? undefined} />
      <ModalBody controls={<></>}>{!error && renderContent()}</ModalBody>
      <ModalActionBar actions={getActions(authorize, hasReadAll, onClose)} actionsFullWidth />
    </BaseModal>
  );
};
