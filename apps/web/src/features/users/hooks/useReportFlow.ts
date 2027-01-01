import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { ErrorCode, APIError } from '@discord/core';
import { submitReport } from '@/features/users/lib/report/reportActions';
import { getInitialAnswers, type ReportAnswers, type ReportStep } from '@/features/users/lib/report/reportAnswers';
import { findElement, type ReportMenu } from '@/features/users/lib/report/reportMenu';
import type { ReportSubject } from '@/features/users/lib/report/reportSubject';

const describeError = (error: unknown) => {
  if (error instanceof APIError && error.code === ErrorCode.InvalidFormBody) {
    return intl.string(t.IN_APP_REPORTING_SUBMIT_VALIDATION_ERROR);
  }

  return intl.string(t.MOBILE_REPORTS_SUBMIT_FAILED);
};

/** Walks through the steps of a report and keeps the answers for when they're gone back to. */
export const useReportFlow = (menu: ReportMenu, subject: ReportSubject, onSubmit?: () => void) => {
  const [nodeId, setNodeId] = useState(menu.root_node_id);
  const [history, setHistory] = useState<ReportStep[]>([]);
  const [answers, setAnswers] = useState<Record<number, ReportAnswers>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const getAnswers = (id: number) => answers[id] ?? getInitialAnswers(menu.nodes[id]);

  const getStep = (choice?: string): ReportStep => ({ nodeId, choice, answers: getAnswers(nodeId) });

  const goTo = (id: number, choice?: string) => {
    const node = menu.nodes[id];

    if (!node) {
      return;
    }

    if (findElement(node, 'skip') && node.button?.type === 'next') {
      goTo(node.button.target, choice);

      return;
    }

    setError(undefined);
    setHistory([...history, getStep(choice)]);
    setNodeId(id);

    // Only going back brings them up again.
    setAnswers(({ [id]: _, ...others }) => others);
  };

  const goBack = () => {
    const previous = history.at(-1);

    if (previous) {
      setError(undefined);
      setHistory(history.slice(0, -1));
      setNodeId(previous.nodeId);
    }
  };

  const submit = async () => {
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      await submitReport(menu, subject, [...history, getStep()]);
      onSubmit?.();
      goTo(menu.success_node_id);
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    nodeId,
    history,
    isSubmitting,
    error,
    getAnswers,
    changeAnswers: (next: ReportAnswers) => setAnswers({ ...answers, [nodeId]: next }),
    goTo,
    goBack,
    submit,
  };
};

export type ReportFlow = ReturnType<typeof useReportFlow>;
