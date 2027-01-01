import { useState } from 'react';
import { APIError } from '@discord-react/core';
import { submitReport } from '@/features/users/lib/report/reportActions';
import { getInitialAnswers, type ReportAnswers, type ReportStep } from '@/features/users/lib/report/reportAnswers';
import { findElement, type ReportMenu } from '@/features/users/lib/report/reportMenu';
import type { ReportSubject } from '@/features/users/lib/report/reportSubject';

const INVALID_FORM_BODY = 50035;

const describeError = (error: unknown) => {
  if (error instanceof APIError && error.code === INVALID_FORM_BODY) {
    return "We couldn't locate the content you are trying to report. Please review the details of your submission and re-submit.";
  }

  return 'There was an error trying to submit this report. Please try again!';
};

/** Walks through the steps of a report and keeps the answers, also when going back. */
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

    setError(undefined);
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
