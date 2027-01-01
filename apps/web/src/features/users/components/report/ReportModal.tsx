import { useEffect, useRef, useState } from 'react';
import { ModalRoot, Slide, Slides, type ModalRenderProps } from 'discord-mana';
import { useReportFlow, type ReportFlow } from '@/features/users/hooks/useReportFlow';
import { submitReport } from '@/features/users/lib/report/reportActions';
import { getOrderedNodes, type ReportMenu } from '@/features/users/lib/report/reportMenu';
import type { ReportSubject } from '@/features/users/lib/report/reportSubject';
import styles from './ReportModal.module.css';
import { ReportStepView } from './ReportStepView';

interface ReportModalProps extends ModalRenderProps {
  menu: ReportMenu;
  subject: ReportSubject;

  /** After it was sent. */
  onSubmit?: () => void;
}

/** Some steps report on their own once they're shown. */
const useAutoSubmit = (menu: ReportMenu, subject: ReportSubject, { nodeId, history, getAnswers }: ReportFlow) => {
  const submittedIds = useRef(new Set<number>());

  useEffect(() => {
    if (menu.nodes[nodeId].is_auto_submit && !submittedIds.current.has(nodeId)) {
      submittedIds.current.add(nodeId);
      submitReport(menu, subject, [...history, { nodeId, answers: getAnswers(nodeId) }]).catch(() => {});
    }
  });
};

export const ReportModal = ({ menu, subject, onSubmit, transitionState, onClose }: ReportModalProps) => {
  const flow = useReportFlow(menu, subject, onSubmit);

  const [readyId, setReadyId] = useState<string>();

  useAutoSubmit(menu, subject, flow);

  return (
    <ModalRoot transitionState={transitionState} aria-label={menu.nodes[flow.nodeId].header ?? undefined}>
      <Slides centered={false} activeSlide={String(flow.nodeId)} width={440} onSlideReady={setReadyId}>
        {getOrderedNodes(menu).map((node) => (
          <Slide key={node.id} id={String(node.id)}>
            <div className={styles.slide}>
              <ReportStepView
                node={node}
                subject={subject}
                flow={flow}
                isReady={flow.nodeId === node.id && readyId === String(node.id)}
                onClose={onClose}
              />
            </div>
          </Slide>
        ))}
      </Slides>
    </ModalRoot>
  );
};
