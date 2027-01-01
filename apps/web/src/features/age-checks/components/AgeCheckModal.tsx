import { APIError, ErrorCode, type AgeCheckOption } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  ExpressiveModal,
  InlineNotice,
  openModal,
  showToast,
  Spinner,
  Stack,
  Text,
  type ModalRenderProps,
} from 'discord-mana';
import { useEffect, useState } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getAgeCheckArticle } from '@/features/age-checks/lib/articles';
import { AGE_CHECK_GRAPHIC } from '@/features/age-checks/lib/artwork';
import styles from './AgeCheckModal.module.css';
import { AgeCheckOptionRow } from './AgeCheckOptionRow';
import { AgeCheckPage } from './AgeCheckPage';

const showError = (text: string) => showToast({ text, variant: 'critical' });

/** Lets the user choose how to show that they're an adult. Other companies do the check, on their own page. */
export const AgeCheckModal = ({ onClose, ...props }: ModalRenderProps) => {
  const { value: data, error } = useClientStore('ageChecks', ({ options }) => options);
  const [startingOption, setStartingOption] = useState<AgeCheckOption | null>(null);
  const isFailed = error !== undefined;
  const methods = data?.methods ?? [];

  useEffect(() => void client.ageChecks.loadOptions(), []);

  const start = async (option: AgeCheckOption) => {
    setStartingOption(option);

    try {
      const { verification_webview_url: url } = await client.ageChecks.start(option);

      if (url) {
        openModal((pageProps) => <AgeCheckPage {...pageProps} url={url} onDone={onClose} />);
      } else {
        showError(intl.string(t.TIGGER_PAWTECT_GENERIC_ERROR));
      }
    } catch (caught) {
      const isGone = caught instanceof APIError && caught.code === ErrorCode.AgeCheckMethodUnavailable;

      showError(intl.string(isGone ? t.METHOD_NO_LONGER_AVAILABLE : t.TIGGER_PAWTECT_GENERIC_ERROR));
    } finally {
      // Starting one empties the store.
      void client.ageChecks.loadOptions();
      setStartingOption(null);
    }
  };

  return (
    <ExpressiveModal
      {...props}
      onClose={onClose}
      gradientColor="blue"
      graphic={AGE_CHECK_GRAPHIC}
      title={intl.string(t.EXPRESSIVE_V2_GET_STARTED_HEADER)}
      subtitle={intl.format(t.EXPRESSIVE_V2_GET_STARTED_DESCRIPTION_ALT, {
        handleOnHelpUrlHook: () => void window.open(getAgeCheckArticle(), '_blank', 'noopener'),
      })}
    >
      {!data && !isFailed && (
        <Stack align="center">
          <Spinner />
        </Stack>
      )}

      {(isFailed || (data && methods.length === 0)) && (
        <InlineNotice
          type="critical"
          role="alert"
          message={intl.string(isFailed ? t.METHODS_LOAD_ERROR : t.NO_METHODS_AVAILABLE)}
          action={{
            text: intl.string(t.NO_METHODS_AVAILABLE_RELOAD_LABEL),
            onClick: () => void client.ageChecks.loadOptions(undefined, { force: true }),
          }}
        />
      )}

      {methods.length > 0 && (
        <Stack gap={8}>
          {data?.outage_banner_message && (
            <InlineNotice type="warning" role="status" message={data.outage_banner_message} />
          )}

          {methods.map((option) => (
            <AgeCheckOptionRow
              key={`${option.method}-${option.vendor}`}
              option={option}
              isStarting={startingOption === option}
              isDisabled={startingOption !== null}
              onClick={() => void start(option)}
            />
          ))}

          {data?.footer_message && (
            <Text className={styles.footer} variant="body-sm/normal" color="text-muted">
              {data.footer_message}
            </Text>
          )}
        </Stack>
      )}
    </ExpressiveModal>
  );
};
