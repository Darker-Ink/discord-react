import { Fragment, type ReactNode } from 'react';
import { InlineNotice } from 'discord-mana';
import type { ReportFlow } from '@/features/users/hooks/useReportFlow';
import { isNoticeVisible } from '@/features/users/lib/report/reportAnswers';
import type { ReportElement, ReportNode } from '@/features/users/lib/report/reportMenu';
import { isCallReport, type ReportSubject } from '@/features/users/lib/report/reportSubject';
import { ReportBreadcrumbs } from './ReportBreadcrumbs';
import { ReportDisclaimer } from './ReportDisclaimer';
import { ReportCheckboxes, ReportCountry, ReportOptions } from './ReportFields';
import { ReportHotline } from './ReportHotline';
import { ReportInfoRows } from './ReportInfoRows';
import { ReportChoices } from './ReportLists';
import { ReportMarkdown } from './ReportMarkdown';
import { ReportNextSteps } from './ReportNextSteps';
import { ReportPreview } from './ReportPreview';
import { ReportText } from './ReportText';

const PREVIEWS: ReportElement['type'][] = [
  'message_preview',
  'user_preview',
  'guild_preview',
  'channel_preview',
  'guild_scheduled_event_preview',
  'guild_discovery_preview',
  'app_preview',
];

/** The order they're shown in. The menu doesn't decide that. */
const ABOVE: ReportElement['type'][] = ['text_line_resource', 'text', ...PREVIEWS, 'info_rows', 'breadcrumbs'];
const BELOW: ReportElement['type'][] = ['checkbox', 'radio_group', 'inline_notice', 'country_select'];

/** Calls show what they're about first. */
const ABOVE_IN_CALLS: ReportElement['type'][] = ['text_line_resource', ...PREVIEWS, 'text', 'info_rows', 'breadcrumbs'];

interface ReportContentProps {
  node: ReportNode;
  subject: ReportSubject;
  flow: ReportFlow;
}

/** Everything of a step that the menu asks for. */
export const ReportContent = ({ node, subject, flow }: ReportContentProps) => {
  const answers = flow.getAnswers(node.id);
  const isCall = isCallReport(subject);

  const setValue = (name: string, value: string) => {
    flow.changeAnswers({ ...answers, values: { ...answers.values, [name]: value } });
  };

  const renderElement = (element: ReportElement): ReactNode => {
    const field = { value: answers.values[element.name], onChange: (value: string) => setValue(element.name, value) };

    switch (element.type) {
      case 'text_line_resource':
        return <ReportHotline element={element} />;

      case 'text':
        return <ReportText element={element} isSmall={isCall} />;

      case 'info_rows':
        return <ReportInfoRows element={element} />;

      case 'breadcrumbs':
        return <ReportBreadcrumbs history={flow.history} />;

      case 'checkbox':
        return (
          <ReportCheckboxes
            element={element}
            checked={answers.checked}
            onChange={(checked) => flow.changeAnswers({ ...answers, checked })}
          />
        );

      case 'radio_group':
        return <ReportOptions element={element} {...field} />;

      case 'country_select':
        return <ReportCountry element={element} {...field} />;

      case 'inline_notice':
        return (
          isNoticeVisible(node, element, answers) && (
            <InlineNotice
              type={element.data.notice_type}
              role={element.data.visible_when ? 'status' : 'none'}
              message={<ReportMarkdown text={element.data.body} />}
            />
          )
        );

      default:
        return <ReportPreview type={element.type} subject={subject} />;
    }
  };

  const renderElements = (types: ReportElement['type'][]) =>
    types
      .flatMap((type) => node.elements.filter((element) => element.type === type))
      .map((element) => <Fragment key={`${element.type}-${element.name}`}>{renderElement(element)}</Fragment>);

  return (
    <>
      {renderElements(isCall ? ABOVE_IN_CALLS : ABOVE)}
      {isCall && node.button?.type === 'submit' && <ReportDisclaimer color="text-subtle" />}
      <ReportNextSteps node={node} subject={subject} />
      {renderElements(BELOW)}
      <ReportChoices node={node} onChoose={flow.goTo} />
    </>
  );
};
