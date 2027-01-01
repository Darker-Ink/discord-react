import { Spinner } from '../Spinner';
import type { ModalRenderProps } from '../ModalStack/modalStore';
import { useManaContext } from '../ManaContext';
import { ModalRoot, ModalSize } from './ModalRoot';
import styles from './ModalRoot.module.css';

const ModalSpinner = ({ transitionState }: ModalRenderProps) => {
  const { i18n } = useManaContext();
  return (
    <ModalRoot
      transitionState={transitionState}
      aria-label={i18n.SPINNER_LOADING_LABEL}
      size={ModalSize.SMALL}
      parentComponent="renderModalSpinner"
    >
      <div className={styles.spinnerContainer}>
        <Spinner />
      </div>
    </ModalRoot>
  );
};

ModalSpinner.displayName = 'ModalSpinner';

// What `openModalLazy` shows while the modal is still loading.
export const renderModalSpinner = (props: ModalRenderProps) => <ModalSpinner {...props} />;
