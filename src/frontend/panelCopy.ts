/**
 * Pure copy/state helpers for the issue panel. No Forge imports so unit
 * tests (vitest) can import this file directly.
 */

/** digest.source as produced by the engine. */
export type PanelSource = 'demo' | 'live';

/** Which way the mode switch should flip, given (source, demoMode). */
export type PanelModeAction = 'use-demo-corpus' | 'use-site-history' | 'keep-demo-data';

export interface PanelNotice {
  /** SectionMessage title. */
  title: string;
  /** SectionMessage body. */
  body: string;
  /** Label of the mode-switch action button. */
  actionLabel: string;
  /** Machine-readable switch target, mapped to setDemoMode by the panel. */
  action: PanelModeAction;
  /** True when the persisted demo-mode flag is on. While it is on, the
   *  creation trigger posts a digest for ANY new issue type. */
  demoMode: boolean;
}

const DEMO_BODY =
  'This site has little resolved incident history yet, so the Time Machine is showing a seeded demo corpus ' +
  '(Northbeam Commerce). Resolve real incidents to switch to live matching — or use the toggle below.';

const SITE_BODY =
  "Matching against this site's resolved incidents. You can also switch to the seeded demo corpus " +
  '(Northbeam Commerce) to see the product with vivid sample data.';

/**
 * Decide which notice the panel shows for a given engine source and the
 * persisted demo-mode flag.
 *  - demoMode on  -> demo corpus is authoritative; offer switching back.
 *  - source demo (flag off, <3 resolved incidents on the site) -> fallback
 *    demo corpus; offer keeping it.
 *  - source live  -> site history; offer the demo corpus so judges on an
 *    established site can still see the product with sample data.
 */
export function panelNotice(source: PanelSource, demoMode: boolean): PanelNotice {
  if (demoMode) {
    return { title: 'Demo corpus in use', body: DEMO_BODY, actionLabel: 'Use site history', action: 'use-site-history', demoMode: true };
  }
  if (source === 'demo') {
    return { title: 'Demo corpus in use', body: DEMO_BODY, actionLabel: 'Keep demo data', action: 'keep-demo-data', demoMode: false };
  }
  return { title: 'Site history in use', body: SITE_BODY, actionLabel: 'Use demo corpus', action: 'use-demo-corpus', demoMode: false };
}

/** The mode the switch action flips to: demo on, or off. */
export function panelSwitchTarget(notice: PanelNotice): boolean {
  return notice.action !== 'use-site-history';
}

/** Result kinds for posting the digest — drive the panel message appearance. */
export type DigestPostKind = 'posted' | 'already-posted' | 'issue-not-found' | 'failed';

export function digestPostKind(posted: boolean, reason: string | null): DigestPostKind {
  if (posted) return 'posted';
  if (reason === 'already-posted') return 'already-posted';
  if (reason === 'issue-not-found') return 'issue-not-found';
  return 'failed';
}

/** SectionMessage appearance per digest post result. */
export function digestPostAppearance(kind: DigestPostKind): 'success' | 'information' | 'warning' {
  switch (kind) {
    case 'posted':
      return 'success';
    case 'already-posted':
      return 'information';
    case 'issue-not-found':
    case 'failed':
      return 'warning';
  }
}

export function digestPostMessage(kind: DigestPostKind): string {
  switch (kind) {
    case 'posted':
      return 'Digest posted to the issue.';
    case 'already-posted':
      return 'Digest already posted on this issue.';
    case 'issue-not-found':
      return 'Issue not found — digest not posted.';
    case 'failed':
      return 'Posting failed — try again.';
  }
}
