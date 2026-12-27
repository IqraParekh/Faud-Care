/** The webinar promoted in the site-wide popup (components/webinar-popup.tsx). */
export const webinar = {
  /** Poster in /public. The popup stays hidden until this file exists. */
  posterSrc: '/webinar-navigating-disagreement.jpg',
  posterAlt: 'FUAD free webinar — Navigating Disagreement with Muhammad Adeel Hanif',
  /** The button under the poster. */
  registerLabel: 'Register for free',
  /** This event's own registration page (Admin → Events → Navigating Disagreement). */
  registrationPath: '/events/c821c386-83c1-46db-963c-c2a424886ba5/register',
  /**
   * The Google Form's own header image. Google leaves it out when a form is
   * shown inside another site, so the registration page shows it instead.
   */
  formHeader: {
    src: '/webinar-form-header.png',
    width: 1559,
    height: 385,
    alt: 'Navigating Disagreements, a FUAD webinar with Muhammad Adeel Hanif. 09 January 2027, 6:30 PM (PKT), online, free registration.',
  },
  /** The popup stops appearing once the webinar is over (7:30 PM PKT). */
  endsAt: '2027-01-09T19:30:00+05:00',
  delayMs: 4000,
  /** On the homepage it waits for the first scroll, or this long, so the opening is seen first. */
  homeDelayMs: 12000,
  /** Remembers, for this browsing session, that the popup was shown. */
  sessionKey: 'fuad_webinar_navigating_disagreement',
  metaParams: {
    content_name: 'Navigating Disagreement Webinar',
    content_category: 'Webinar',
  },
}
