// These public sample routes have no authenticated learner, even on a returning browser.
export function isSampleSurface(pathname: string) {
  return /^\/(?:lab|it|in)(?:\/|$)/.test(pathname);
}
