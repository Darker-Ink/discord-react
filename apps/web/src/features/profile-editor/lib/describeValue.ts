import { intl, t } from '@discord/i18n';

interface ItemValue {
  isSet: boolean;
  isInherited: boolean;
  isChanged: boolean;
  name: string | undefined;
  pendingLabel: string;
  currentLabel: string;
}

/** What a server's profile has from the main one. */
const describeInherited = (value: string) => {
  return intl.formatToPlainString(t.USER_PROFILE_EDITING_NOT_SET_PER_SERVER_A11Y, { value });
};

/** For screen readers: what the field has now, and where a server's profile gets it from. */
export const describeItem = ({ isSet, isInherited, isChanged, name, pendingLabel, currentLabel }: ItemValue) => ({
  value:
    isSet && !isInherited
      ? name || (isChanged ? pendingLabel : currentLabel)
      : intl.string(t.USER_PROFILE_EDITING_NOT_SET_A11Y),
  hint: isInherited ? describeInherited(name ?? currentLabel) : undefined,
});
