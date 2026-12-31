import type { MemberListItem, MemberListOperation } from '@core/events';

export type ListMember = NonNullable<MemberListItem['member']>;

const getItems = (operation: MemberListOperation) => {
  if (operation.op === 'SYNC') {
    return operation.items;
  }

  return 'item' in operation ? [operation.item] : [];
};

/** Everyone who comes with an update of a member list. */
export const getListMembers = (operations: MemberListOperation[]): ListMember[] => {
  return operations.flatMap(getItems).flatMap(({ member }) => member ?? []);
};
