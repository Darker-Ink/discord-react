import { Fragment, type ReactNode } from 'react';
import { InlineNotice } from 'discord-mana';
import type { ReportFlow } from '@/features/users/hooks/useReportFlow';
import { isNoticeVisible } from '@/features/users/lib/report/reportAnswers';
import { isChoiceElement, type ReportElement, type ReportNode } from '@/features/users/lib/report/reportMenu';
import type { ReportSubject } from '@/features/users/lib/report/reportSubject';
import { ReportBreadcrumbs } from './ReportBreadcrumbs';
import { ReportCheckboxes, ReportChoice, ReportFreeText } from './ReportFields';
import { ReportHotline } from './ReportHotline';
import { ReportInfoRows } from './ReportInfoRows';
import { ReportChoices, ReportLinks } from './ReportLists';
import { ReportMarkdown } from './ReportMarkdown';
import { ReportNextSteps } from './ReportNextSteps';
import { ReportPreview } from './ReportPreview';
import { ReportText } from './ReportText';

interface ReportContentProps {
  node: ReportNode;
  subject: ReportSubject;
  flow: ReportFlow;
}

/** Everything of a step that the menu asks for. */
export const ReportContent = ({ node, subject, flow }: ReportContentProps) => {
  const answers = flow.getAnswers(node.id);

  const setValue = (name: string, value: string) => {
    flow.changeAnswers({ ...answers, values: { ...answers.values, [name]: value } });
  };

  const renderElement = (element: ReportElement): ReactNode => {
    const field = { value: answers.values[element.name], onChange: (value: string) => setValue(element.name, value) };

    if (element.type.endsWith('_preview')) {
      return <ReportPreview subject={subject} />;
    }

    if (isChoiceElement(element)) {
      return <ReportChoice element={element} {...field} />;
    }

    switch (element.type) {
      case 'text_line_resource':
        return <ReportHotline element={element} />;

      case 'text':
        return <ReportText element={element} />;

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

      case 'inline_notice':
        return (
          isNoticeVisible(node, element, answers) && (
            <InlineNotice
              type={element.data.notice_type}
              role="status"
              message={<ReportMarkdown text={element.data.body} />}
            />
          )
        );

      case 'free_text':
        return <ReportFreeText element={element} {...field} />;

      default:
        return null;
    }
  };

  return (
    <>
      {node.elements.map((element) => (
        <Fragment key={`${element.type}-${element.name}`}>{renderElement(element)}</Fragment>
      ))}

      <ReportNextSteps node={node} subject={subject} />
      {node.children.length > 0 && <ReportChoices node={node} onChoose={flow.goTo} />}
      <ReportLinks node={node} />
    </>
  );
};
