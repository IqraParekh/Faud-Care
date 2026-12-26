/**
 * Marks the page as "quiet" while someone is taking a pause, so nothing else
 * (such as the webinar popup) interrupts them.
 */
export function setQuiet(quiet: boolean): void {
  if (quiet) document.documentElement.dataset.quiet = ''
  else delete document.documentElement.dataset.quiet
}

export function isQuiet(): boolean {
  return 'quiet' in document.documentElement.dataset
}
