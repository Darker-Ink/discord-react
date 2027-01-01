import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import type { APIGuild, APIRole } from 'discord-api-types/v10';
import { RadioGroup, ScrollerThin, SearchableSelect, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { usePruneEstimate } from '@/features/moderation/hooks/usePruneEstimate';
import { clearEstimates } from '@/features/moderation/lib/pruneEstimates';
import { client } from '@/shared/lib/client';
import styles from './PruneModal.module.css';

const DAY_OPTIONS = [7, 30];

const getDescription = (hasRoles: boolean, isCounting: boolean) => {
  if (hasRoles) {
    return isCounting ? t.FORM_HELP_LAST_SEEN_WITH_ROLES_1_PROGRESS : t.FORM_HELP_LAST_SEEN_WITH_ROLES_1;
  }

  return isCounting ? t.FORM_HELP_LAST_SEEN_1_PROGRESS : t.FORM_HELP_LAST_SEEN_1;
};

interface PruneModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name'>;

  /** The ones below your own highest role, without @everyone. */
  roles: Pick<APIRole, 'id' | 'name'>[];
}

export const PruneModal = ({ guild, roles, ...props }: PruneModalProps) => {
  const [days, setDays] = useState(DAY_OPTIONS[0]);
  const [roleIds, setRoleIds] = useState<string[]>([]);
  const { count, isCounting } = usePruneEstimate(guild.id, days, roleIds);

  // The modal closes without waiting, and nothing says when it didn't work.
  const prune = () => {
    void client.moderation.prune(guild.id, { days, roleIds }).catch(() => undefined);
    clearEstimates();
  };

  return (
    <FormModal
      {...props}
      title={`${intl.string(t.PRUNE_MEMBERS)}\u2014${guild.name}`}
      submitText={intl.string(t.PRUNE)}
      onSubmit={prune}
    >
      <Stack gap={16}>
        <RadioGroup
          label={intl.string(t.FORM_LABEL_LAST_SEEN)}
          options={DAY_OPTIONS.map((value) => ({
            name: intl.formatToPlainString(t.LAST_SEEN, { days: value }),
            value,
          }))}
          value={days}
          onChange={setDays}
        />

        <ScrollerThin className={styles.roles}>
          <SearchableSelect
            wrapTags
            label={intl.string(t.PRUNE_WITH_ROLES)}
            selectionMode="multiple"
            maxOptionsVisible={10}
            options={roles.map(({ id, name }) => ({ id, value: id, label: name }))}
            value={roleIds}
            onSelectionChange={setRoleIds}
          />
        </ScrollerThin>

        <Text variant="body-sm/normal">
          {/* -1 is for when nothing is counted yet. */}
          {intl.format(getDescription(roleIds.length > 0, isCounting), { members: count ?? -1, days })}
        </Text>
      </Stack>
    </FormModal>
  );
};
