import { InlineNotice, Text } from 'discord-mana';
import { findElement, type ReportNode } from '@/features/users/lib/report/reportMenu';
import { isCallReport, type ReportSubject } from '@/features/users/lib/report/reportSubject';
import { getArtworkURL } from '@/shared/lib/cdn';
import { ReportDisclaimer } from './ReportDisclaimer';
import styles from './ReportIntro.module.css';
import { ReportMarkdown } from './ReportMarkdown';

const SENT_ARTWORK = getArtworkURL('9d1441338ce9090a7c1e9fab8fe34e58daa2ab7df4ac84fa280c308869d8f27b');

interface ReportIntroProps {
  node: ReportNode;
  subject: ReportSubject;
}

/** What comes right under the title of a step. */
export const ReportIntro = ({ node, subject }: ReportIntroProps) => {
  const { header, subheader, info, button } = node;

  return (
    <>
      {findElement(node, 'success') && (
        <div className={styles.artwork}>
          <img src={SENT_ARTWORK} alt="" role="presentation" width={288} height={162} />
        </div>
      )}

      <div>
        {subheader && header !== '' && (
          <Text className={styles.subtitle} variant="body-md/normal" color="text-subtle">
            <ReportMarkdown text={subheader} />
          </Text>
        )}

        {button?.type === 'submit' && !isCallReport(subject) && <ReportDisclaimer />}
      </div>

      {info && (
        <div className={styles.info}>
          <InlineNotice type="info" role="none" message={<ReportMarkdown text={info} />} />
        </div>
      )}
    </>
  );
};
