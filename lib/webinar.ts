/** The webinar promoted in the site-wide popup (components/webinar-popup.tsx). */
export const webinar = {
  /** Poster in /public. The popup stays hidden until this file exists. */
  posterSrc: '/webinar-navigating-disagreement.png',
  posterAlt: 'FUAD free webinar — Navigating Disagreement with Muhammad Adeel Hanif',
  /** This event's own registration page (Admin → Events → Navigating Disagreement). */
  registrationPath: '/events/c821c386-83c1-46db-963c-c2a424886ba5/register',
  /** The popup stops appearing once the webinar is over (7:30 PM PKT). */
  endsAt: '2027-01-09T19:30:00+05:00',
  delayMs: 4000,
  /** Remembers, for this browsing session, that the popup was shown. */
  sessionKey: 'fuad_webinar_navigating_disagreement',
  metaParams: {
    content_name: 'Navigating Disagreement Webinar',
    content_category: 'Webinar',
  },
}
