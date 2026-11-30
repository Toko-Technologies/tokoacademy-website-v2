'use client';

/**
 * Shown on /msme/apply in place of the form while MSME_APPLICATIONS_OPEN is
 * false: a dialog that says applications are closed, over a plain notice that
 * says the same thing.
 *
 * The dialog is in the exported HTML, so it shows before any JavaScript has
 * loaded and without JavaScript at all. Once the page is running it behaves
 * as a modal dialog should: focus moves into it and stays there, the page
 * behind does not scroll, and Escape or the close button dismisses it, leaving
 * the notice underneath.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '../Icons';
import { MSME_PATH } from '../config';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Contact() {
  return (
    <p className="closed-contact">
      Questions? Call or WhatsApp <a href="tel:+2348088256055">+234 808 825 6055</a>, or email{' '}
      <a href="mailto:info@tokoacademy.org">info@tokoacademy.org</a>.
    </p>
  );
}

export default function ClosedNotice() {
  const [open, setOpen] = useState(true);
  const dialogRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLAnchorElement>(null);
  const noticeRef = useRef<HTMLHeadingElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    primaryRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !dialogRef.current.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !dialogRef.current.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, close]);

  // After the dialog is dismissed, put focus on the notice it was covering.
  useEffect(() => {
    if (!open) noticeRef.current?.focus();
  }, [open]);

  return (
    <>
      <div className="closed-panel card">
        <span className="closed-icon" aria-hidden="true"><Icon name="lock" /></span>
        <h2 id="closed-notice-title" ref={noticeRef} tabIndex={-1}>Applications are closed</h2>
        <p>
          We are no longer accepting applications for the MSME Capacity Development Training. Thank you to every
          business that applied. If you have already applied, there is nothing more you need to do: our team will
          contact you by phone or email if your business qualifies.
        </p>
        <div className="closed-actions">
          <Link className="btn-primary" href={MSME_PATH}>
            Programme details
            <Icon name="arrow" />
          </Link>
          <Link className="btn-secondary" href="/">Back to home</Link>
        </div>
        <Contact />
      </div>

      {open && (
        <div className="closed-overlay" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div
            ref={dialogRef}
            className="closed-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="closed-dialog-title"
            aria-describedby="closed-dialog-body"
          >
            <button type="button" className="closed-x" onClick={close} aria-label="Close">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <span className="closed-icon" aria-hidden="true"><Icon name="lock" /></span>
            <p className="eyebrow text-brand">MSME Capacity Development Training</p>
            <h2 id="closed-dialog-title">Applications are closed</h2>
            <p id="closed-dialog-body">
              Thank you for your interest. We are no longer accepting applications for this training. If you have
              already applied, our team will contact you if your business qualifies.
            </p>
            <div className="closed-actions">
              <Link ref={primaryRef} className="btn-primary" href={MSME_PATH}>
                Programme details
                <Icon name="arrow" />
              </Link>
              <Link className="btn-secondary" href="/">Back to home</Link>
            </div>
            <Contact />
          </div>
        </div>
      )}
    </>
  );
}
