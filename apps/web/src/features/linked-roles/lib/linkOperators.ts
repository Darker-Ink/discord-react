/** How a value is compared with the one of a rule. */
export const LinkOperator = { Equal: 1, NotEqual: 2, LessThan: 3, GreaterThan: 4 } as const;

/** "At least 5" is kept as "more than 4". */
export const toLinkValue = (count: number, operator: number) => {
  switch (operator) {
    case LinkOperator.GreaterThan:
      return String(Math.max(0, count - 1));

    case LinkOperator.LessThan:
      return String(Math.max(1, count + 1));

    default:
      return String(count);
  }
};

export const getMinCount = (operator: number) => {
  switch (operator) {
    case LinkOperator.GreaterThan:
      return 1;

    case LinkOperator.LessThan:
      return 0;

    default:
      return undefined;
  }
};

export const fromLinkValue = (value: string | null | undefined, operator: number) => {
  const count = Math.round(Number(value ?? 0));

  switch (operator) {
    case LinkOperator.GreaterThan:
      return Math.max(1, count + 1);

    case LinkOperator.LessThan:
      return Math.max(0, count - 1);

    default:
      return count;
  }
};
