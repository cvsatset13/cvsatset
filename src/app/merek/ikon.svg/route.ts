import { svgIkon } from '@/lib/merek';

export const dynamic = 'force-static';

export function GET() {
  return new Response(svgIkon(512), { headers: { 'content-type': 'image/svg+xml' } });
}
