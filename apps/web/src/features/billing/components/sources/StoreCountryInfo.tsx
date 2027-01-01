import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CircleInformationIcon, Clickable, Popover, tokens } from 'discord-mana';
import { useRef, useState } from 'react';
import { openDiscord } from '@/features/billing/lib/openDiscord';
import { helpArticle } from '@/shared/lib/helpArticle';

/** What the country of an account decides. */
export const StoreCountryInfo = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [isOpen, setOpen] = useState(false);

  return (
    <>
      <Clickable
        innerRef={ref}
        aria-label={intl.string(t.BILLING_STORE_COUNTRY_LEARN_MORE)}
        onClick={() => setOpen(!isOpen)}
      >
        <CircleInformationIcon size="xs" color={tokens.colors.ICON_SUBTLE} />
      </Clickable>

      <Popover
        targetElementRef={ref}
        shouldShow={isOpen}
        alignmentStrategy="trigger-center"
        position="top"
        size="sm"
        title=""
        body={intl.string(t.BILLING_STORE_COUNTRY_MODAL_BODY)}
        onRequestClose={() => setOpen(false)}
        actions={[
          {
            text: intl.string(t.BILLING_STORE_COUNTRY_LEARN_MORE),
            variant: 'primary',

            onClick: () => {
              openDiscord(helpArticle(HelpArticle.StoreCountry));
              setOpen(false);
            },
          },
        ]}
      />
    </>
  );
};
