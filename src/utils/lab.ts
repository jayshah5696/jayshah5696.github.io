// The /lab pages are art-direction studies of real pages. Each one stands in for the page it studies,
// so the shared nav and emblem must look exactly as they do there.
export const STUDIES: Record<string, string> = {
  home: '/',
  post: '/posts/stop-renting-your-workflow/',
  reads: '/reads/2026/08/reinforcement-learning-for-llms-a-complete-guide/',
  projects: '/projects/',
  about: '/about/',
};

/** The real page a /lab URL studies, or undefined when the URL is not a study. */
export function studyOf(pathname: string): string | undefined {
  return STUDIES[pathname.match(/^\/lab\/([a-z]+)\//)?.[1] ?? ''];
}

/** The path the shared nav should highlight. */
export const navPath = (pathname: string) => studyOf(pathname) ?? pathname;
