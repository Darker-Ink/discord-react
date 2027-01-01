import { client } from '@/shared/lib/client';
import type { ReportStep } from './reportAnswers';
import { findElement, type ReportMenu } from './reportMenu';
import { getSubjectIds, type ReportSubject } from './reportSubject';

export const loadReportMenu = (name: ReportSubject['name'], variant?: string) => {
  return client.reports.getMenu<ReportMenu>(name, variant);
};

const getSubmittedElements = (menu: ReportMenu, steps: ReportStep[]) => {
  const elements = steps.map(({ nodeId, answers }) => {
    const checkbox = findElement(menu.nodes[nodeId], 'checkbox');

    return { ...(checkbox && { [checkbox.name]: Object.keys(answers.checked) }), ...answers.values };
  });

  return Object.assign({}, ...elements) as Record<string, string | string[]>;
};

export const submitReport = (menu: ReportMenu, subject: ReportSubject, steps: ReportStep[]) => {
  return client.reports.submit(subject.name, {
    version: menu.version,
    variant: menu.variant,
    language: menu.language ?? 'en',
    breadcrumbs: steps.map((step) => step.nodeId),
    elements: getSubmittedElements(menu, steps),
    ...getSubjectIds(subject),
  });
};
