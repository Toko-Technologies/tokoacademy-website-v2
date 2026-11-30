export const MSME_PATH = '/msme/';
export const MSME_APPLY_PATH = '/msme/apply/';

/**
 * Is the MSME application form taking new applications?
 *
 * false: /msme/apply shows an "Applications are closed" dialog instead of the
 * form, the /msme page stops saying registration is open, and the header's
 * "Register free" button goes back to the site-wide "Apply Now".
 *
 * Closing it here only changes the website. Two other things must match:
 *  - public/api/msme-notify.php has its own MSME_APPLICATIONS_OPEN, which stops
 *    it emailing and texting (SMS costs money). Keep the two the same.
 *  - The Google Form takes answers directly, so also turn off
 *    "Accepting responses" in the form's Responses tab.
 */
export const MSME_APPLICATIONS_OPEN = false;
