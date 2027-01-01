import { userModals } from '@/features/users/modals';
import { loadReportMenu } from './reportActions';
import type { ReportSubject } from './reportSubject';

interface ReportOptions {
  variant?: string;

  /** After it was sent. */
  onSubmit?: () => void;
}

/** Gets the steps for this kind of report and opens it. */
export const openReport = async (subject: ReportSubject, { variant, onSubmit }: ReportOptions = {}) => {
  const menu = await loadReportMenu(subject.name, variant);

  return userModals.report.open({ menu, subject, onSubmit });
};
