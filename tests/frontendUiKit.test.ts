import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Regression guard for the panel crash found in the 2026-12-03 smoke test:
 * the Forge UI Kit runtime renders "Error rendering app - encountered
 * unknown component strong." whenever the panel renders raw HTML tags such
 * as <strong>. The empty state hid this because it renders no rows; any
 * site with real matches crashed the panel. UI Kit has no <strong>/<em>
 * components — emphasis must go through supported props (e.g.
 * <Text weight="bold">).
 */

const FRONTEND_SOURCE = readFileSync(join(__dirname, '..', 'src', 'frontend', 'index.tsx'), 'utf8');

const FORBIDDEN_TAGS = ['strong', 'em', 'b', 'i', 'code', 'u'];

describe('frontend panel uses only UI Kit components', () => {
  it('contains no raw HTML emphasis tags (UI Kit runtime cannot render them)', () => {
    for (const tag of FORBIDDEN_TAGS) {
      const openTag = new RegExp(`<${tag}(\\s|>)`, 'g');
      expect(FRONTEND_SOURCE.match(openTag), `raw <${tag}> tag found in src/frontend/index.tsx`).toBeNull();
    }
  });

  it('uses the supported Text weight prop for bold emphasis', () => {
    expect(FRONTEND_SOURCE).toMatch(/weight="bold"/);
  });
});
