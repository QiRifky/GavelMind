import { afterEach, describe, expect, it, vi } from 'vitest';
vi.mock('node:dns/promises', () => { const lookup = vi.fn(async () => [{ address: '93.184.216.34' }]); return { lookup, default: { lookup } }; });
import { firecrawlPage, gatewayBase, publicTarget } from '../lib/sprite-connectors.server';
const base = (service: string) => `https://api.sprites.dev/v1/gateway/${service}/test-connection`;
afterEach(() => vi.unstubAllGlobals());
describe('Sprites evidence', () => {
  it('uses Firecrawl Markdown from /v2/scrape', async () => {
    const fetch = vi.fn(async (_input: string) => Response.json({ success: true, data: { markdown: 'Official event source quotation. '.repeat(5) } })); vi.stubGlobal('fetch', fetch);
    expect(await firecrawlPage('https://example.com', base('firecrawl'))).toContain('Official event source quotation.');
    expect(fetch.mock.calls[0]?.[0]).toBe(`${base('firecrawl')}/v2/scrape`);
  });
  it('rejects private source URLs', async () => { await expect(publicTarget('http://127.0.0.1')).rejects.toThrow('public'); });
  it('rejects non-Sprites gateways', () => { expect(() => gatewayBase('https://example.com', 'firecrawl')).toThrow('invalid'); });
  it('does not leak provider bodies', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('private-provider-key', { status: 429 })));
    await expect(firecrawlPage('https://example.com', base('firecrawl'))).rejects.toThrow('HTTP 429');
    await expect(firecrawlPage('https://example.com', base('firecrawl'))).rejects.not.toThrow('private-provider-key');
  });
});
