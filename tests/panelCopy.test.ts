import { describe, expect, it } from 'vitest';
import {
  digestPostAppearance,
  digestPostKind,
  digestPostMessage,
  panelNotice,
  panelSwitchTarget,
} from '../src/frontend/panelCopy';

describe('panelNotice — mode switch shown in BOTH directions (C1)', () => {
  it('site history + demo flag off -> offers the demo corpus', () => {
    const n = panelNotice('live', false);
    expect(n.actionLabel).toBe('Use demo corpus');
    expect(n.action).toBe('use-demo-corpus');
    expect(n.title).toBe('Site history in use');
    expect(n.demoMode).toBe(false);
  });

  it('demo corpus via fallback (flag off) -> offers keeping demo data', () => {
    const n = panelNotice('demo', false);
    expect(n.actionLabel).toBe('Keep demo data');
    expect(n.action).toBe('keep-demo-data');
    expect(n.title).toBe('Demo corpus in use');
  });

  it('demo mode flag on -> offers switching back to site history', () => {
    const n = panelNotice('demo', true);
    expect(n.actionLabel).toBe('Use site history');
    expect(n.action).toBe('use-site-history');
    expect(n.demoMode).toBe(true);
  });

  it('flag on with a live source (contradictory state) still switches back to site history', () => {
    const n = panelNotice('live', true);
    expect(n.actionLabel).toBe('Use site history');
    expect(n.action).toBe('use-site-history');
  });

  it('every notice offers exactly one switch action', () => {
    for (const [source, demoMode] of [['live', false], ['demo', false], ['demo', true], ['live', true]] as const) {
      const n = panelNotice(source, demoMode);
      expect(['Use demo corpus', 'Use site history', 'Keep demo data']).toContain(n.actionLabel);
    }
  });

  it('switch target flips the demo flag off only for use-site-history', () => {
    expect(panelSwitchTarget(panelNotice('live', false))).toBe(true);
    expect(panelSwitchTarget(panelNotice('demo', false))).toBe(true);
    expect(panelSwitchTarget(panelNotice('demo', true))).toBe(false);
  });
});

describe('digestPostKind / appearance / message (C2)', () => {
  it('maps service results to kinds', () => {
    expect(digestPostKind(true, null)).toBe('posted');
    expect(digestPostKind(false, 'already-posted')).toBe('already-posted');
    expect(digestPostKind(false, 'issue-not-found')).toBe('issue-not-found');
    expect(digestPostKind(false, 'comment-failed')).toBe('failed');
    expect(digestPostKind(false, null)).toBe('failed');
  });

  it('uses distinct appearances: success vs information vs warning', () => {
    expect(digestPostAppearance('posted')).toBe('success');
    expect(digestPostAppearance('already-posted')).toBe('information');
    expect(digestPostAppearance('issue-not-found')).toBe('warning');
    expect(digestPostAppearance('failed')).toBe('warning');
  });

  it('already-posted copy matches the C2 requirement', () => {
    expect(digestPostMessage('already-posted')).toBe('Digest already posted on this issue.');
    expect(digestPostMessage('posted')).toBe('Digest posted to the issue.');
    expect(digestPostMessage('failed')).toBe('Posting failed — try again.');
  });
});
