import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/** Public targets only; gateways must be owner-configured Sprites endpoints. */
export async function publicTarget(raw: string): Promise<string> {
  const url = new URL(raw);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || (url.port && !['80', '443'].includes(url.port))) throw new Error('Use a public HTTP(S) URL without credentials.');
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => [])).map(a => a.address);
  const privateIp = (ip: string) => /^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|198\.(18|19)\.|22[4-9]\.|23\d\.|24\d\.|25[0-5]\.)/.test(ip) || ip === '::' || ip === '::1' || /^f[cd]|^fe[89ab]|^::ffff:/i.test(ip);
  if (!addresses.length || host === 'localhost' || addresses.some(privateIp)) throw new Error('Use a reachable public URL, not a private network address.');
  return url.href;
}

export function gatewayBase(raw: string | undefined, service: string): string {
  if (!raw) throw new Error(`${service} is not configured on this server.`);
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.hostname !== 'api.sprites.dev' || url.port || url.username || url.password || url.search || url.hash || !new RegExp(`^/v1/gateway/${service}/[\\w-]+/?$`).test(url.pathname)) throw new Error(`${service} gateway configuration is invalid.`);
  return url.href.replace(/\/$/, '');
}

export async function spriteRequest(base: string, path: string, body?: object): Promise<Record<string, unknown>> {
  const response = await fetch(`${base}${path}`, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}), redirect: 'manual', signal: AbortSignal.timeout(110000) });
  // Never expose provider bodies or private connector identifiers.
  if (!response.ok) throw new Error(`Connector request failed (HTTP ${response.status}). Check Sprite access, provider quota, and configuration.`);
  const text = await response.text();
  if (text.length > 2000000) throw new Error('Connector response is too large.');
  const data: unknown = JSON.parse(text);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Connector returned invalid data.');
  const result = data as Record<string, unknown>;
  if (result['success'] === false || result['status'] === 'error') throw new Error('Connector could not complete this request. Check the source and provider account.');
  return result;
}

export async function firecrawlPage(raw: string, gateway: string): Promise<string> {
  const url = await publicTarget(raw);
  const result = await spriteRequest(gatewayBase(gateway, 'firecrawl'), '/v2/scrape', { url, formats: ['markdown'], onlyMainContent: true });
  const data = result['data'] as Record<string, unknown> | undefined;
  const markdown = data?.['markdown'];
  if (typeof markdown !== 'string' || markdown.trim().length < 80) throw new Error('Firecrawl returned no readable event text.');
  return markdown.slice(0, 40000);
}
