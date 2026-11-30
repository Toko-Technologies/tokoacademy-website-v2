import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import { Icon } from '../Icons';
import { MSME_APPLICATIONS_OPEN, MSME_PATH } from '../config';
import ApplyForm from './ApplyForm';
import ClosedNotice from './ClosedNotice';
import './apply.css';

/**
 * Application form for the MSME Capacity Development Training.
 *
 * The page from tokopage.zip (apply/index.html). Its header and footer are the
 * site's; the "Programme details" link that was in its header sits above the
 * heading instead. Answers are submitted into the Google Form; see ApplyForm.
 *
 * While MSME_APPLICATIONS_OPEN is false (config.ts) the form is not rendered
 * at all: the page shows an "Applications are closed" dialog instead and asks
 * search engines not to index it.
 */

export const metadata: Metadata = {
  ...pageMetadata({
    path: '/msme/apply',
    title: MSME_APPLICATIONS_OPEN
      ? 'Apply: MSME Capacity Development Training'
      : 'Applications closed: MSME Capacity Development Training',
    description: MSME_APPLICATIONS_OPEN
      ? 'Application form for the free MSME Capacity Development Training for businesses in Yola North and Yola South. Organised by Toko Academy with GIZ (SEPIN-SUSI Project).'
      : 'Applications for the free MSME Capacity Development Training by Toko Academy with GIZ (SEPIN-SUSI Project) are now closed.',
    image: {
      url: '/images/msme/hero-market-traders.jpg',
      alt: 'Two women in traditional attire trading fresh vegetables at a busy Nigerian market',
      width: 1600,
      height: 1067,
    },
  }),
  ...(MSME_APPLICATIONS_OPEN ? {} : { robots: { index: false, follow: true } }),
};

export default function MsmeApplyPage() {
  return (
    <>
      <section className="apply-intro">
        <div className="section-container">
          <Link className="back-link" href={MSME_PATH}>
            <Icon name="back" />
            <span>Programme details</span>
          </Link>
          <p className="eyebrow text-brand">Application form · Toko Academy × GIZ SEPIN-SUSI</p>
          <h1>Apply for the MSME Capacity Development Training</h1>
          {MSME_APPLICATIONS_OPEN ? (
            <>
              <p className="lead">Answer based on what is true for your business today, not what you plan to do. There are no right or wrong answers; honest answers help us place you in the training that will help you most.</p>
              <ul className="apply-facts">
                <li><Icon name="tag" /><strong>100% free</strong></li>
                <li><Icon name="cal" />2-week programme</li>
                <li><Icon name="pin" />Yola North &amp; Yola South only</li>
                <li><Icon name="clock" />About 15 minutes</li>
              </ul>
            </>
          ) : (
            <p className="lead">Applications for this training are now closed.</p>
          )}
        </div>
      </section>

      <section className="apply-body">
        <div className="section-container apply-layout">
          {MSME_APPLICATIONS_OPEN ? <ApplyForm /> : <ClosedNotice />}
        </div>
      </section>
    </>
  );
}
