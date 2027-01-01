import { useId } from 'react';
import { Checkbox, HiddenVisually, type CheckboxProps } from 'discord-mana';

interface LabeledCheckboxProps extends Pick<CheckboxProps, 'checked' | 'disabled' | 'onChange'> {
  /** Only screen readers get to know it. */
  label: string;
}

export const LabeledCheckbox = ({ label, ...props }: LabeledCheckboxProps) => {
  const id = useId();

  return (
    <>
      <HiddenVisually id={id}>{label}</HiddenVisually>
      <Checkbox {...props} labeledBy={id} />
    </>
  );
};
