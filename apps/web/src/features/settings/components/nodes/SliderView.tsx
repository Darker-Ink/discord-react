import { Slider } from 'discord-mana';
import { useState } from 'react';
import type { SliderNode } from '@/features/settings/lib/nodes/types';
import { ControlContainer } from './ControlContainer';

interface SliderViewProps {
  node: SliderNode;
}

export const SliderView = ({ node }: SliderViewProps) => {
  const { min, max, marks, formatMark } = node;
  const savedValue = node.useValue();
  const [value, setValue] = useState(savedValue);
  const [previousValue, setPreviousValue] = useState(savedValue);

  if (savedValue !== previousValue) {
    setPreviousValue(savedValue);
    setValue(savedValue);
  }

  const formatPercent = (current: number) => `${((100 * (current - min)) / (max - min)).toFixed(0)}%`;

  return (
    <ControlContainer>
      <Slider
        label={node.useTitle()}
        description={node.useDescription()}
        badge={node.useBadge?.()}
        helperText={node.useHelperText?.()}
        disabled={node.useIsDisabled?.()}
        value={value}
        minValue={min}
        maxValue={max}
        defaultMark={node.useDefaultMark?.()}
        formatValue={node.formatValue ?? formatPercent}
        marks={marks?.map((mark) => ({ value: mark, label: formatMark ? formatMark(mark) : `${mark}` }))}
        snapToMarks={node.snapsToMarks}
        onChange={(next) => {
          setValue(next);
          node.onChange?.(next);
        }}
        onChangeEnd={node.setValue}
      />
    </ControlContainer>
  );
};
