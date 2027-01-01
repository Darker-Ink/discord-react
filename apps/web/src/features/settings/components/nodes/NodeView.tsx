import { useEffect } from 'react';
import type { SettingsNode } from '@/features/settings/lib/nodes/types';
import { AccordionView } from './AccordionView';
import { ButtonView } from './ButtonView';
import { CardView } from './CardView';
import { CategoryView } from './CategoryView';
import { ControlContainer } from './ControlContainer';
import { FieldSetView } from './FieldSetView';
import { InfoView } from './InfoView';
import { LinkView } from './LinkView';
import { ListView } from './ListView';
import { NestedPageView } from './NestedPageView';
import { RadioView } from './RadioView';
import { RelatedView } from './RelatedView';
import { SelectView } from './SelectView';
import { SettingAnchor } from './SettingAnchor';
import { SliderView } from './SliderView';
import { SplitView } from './SplitView';
import { ToggleView } from './ToggleView';

interface NodeViewProps {
  node: SettingsNode;
}

const NodeContent = ({ node }: NodeViewProps) => {
  switch (node.kind) {
    case 'toggle':
      return <ToggleView node={node} />;

    case 'radio':
      return <RadioView node={node} />;

    case 'select':
      return <SelectView node={node} />;

    case 'multiSelect':
      return <SelectView node={node} />;

    case 'slider':
      return <SliderView node={node} />;

    case 'button':
      return <ButtonView node={node} />;

    case 'info':
      return <InfoView node={node} />;

    case 'link':
      return <LinkView node={node} />;

    case 'nestedPage':
      return <NestedPageView node={node} />;

    case 'custom':
      return (
        <ControlContainer>
          <node.Component />
        </ControlContainer>
      );

    case 'fieldSet':
      return <FieldSetView node={node} renderNode={renderNode} />;

    case 'card':
      return <CardView node={node} renderNode={renderNode} />;

    case 'list':
      return <ListView node={node} renderNode={renderNode} />;

    case 'related':
      return <RelatedView node={node} renderNode={renderNode} />;

    case 'split':
      return <SplitView node={node} renderNode={renderNode} />;

    case 'accordion':
      return <AccordionView node={node} renderNode={renderNode} />;

    case 'category':
      return <CategoryView node={node} renderNode={renderNode} />;

    default:
      return null;
  }
};

/** Shows any setting that can be on a page, and everything in it. */
export const NodeView = ({ node }: NodeViewProps) => {
  const { onShow } = node;

  useEffect(() => onShow?.(), [onShow]);

  return (
    <SettingAnchor settingKey={node.key}>
      <NodeContent node={node} />
    </SettingAnchor>
  );
};

export const renderNode = (node: SettingsNode) => <NodeView key={node.key} node={node} />;
