import type { ComponentType, Context, ReactNode } from 'react';

type Render<Props> = (props: Props) => ReactNode;

/** The component with something else in front of it. */
export const withBefore = <Props extends object>(Original: ComponentType<Props>, render: Render<Props>) => {
  const WithBefore = (props: Props) => (
    <>
      {render(props)}
      <Original {...props} />
    </>
  );

  return WithBefore;
};

/** The component with something else after it. */
export const withAfter = <Props extends object>(Original: ComponentType<Props>, render: Render<Props>) => {
  const WithAfter = (props: Props) => (
    <>
      <Original {...props} />
      {render(props)}
    </>
  );

  return WithAfter;
};

/** The component, which tells everything in it something about itself. */
export const withContext = <Props extends object, Value>(
  Original: ComponentType<Props>,
  { Provider }: Context<Value>,
  getValue: (props: Props) => Value,
) => {
  const WithContext = (props: Props) => (
    <Provider value={getValue(props)}>
      <Original {...props} />
    </Provider>
  );

  return WithContext;
};
