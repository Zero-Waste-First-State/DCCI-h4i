export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { renderToBuffer } from '@react-pdf/renderer';
import DnrecPdf from './DnrecPdf';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY! // server-only
);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const yearParam = searchParams.get('year');
  const siteParam = searchParams.get('site');
  
  // Build arguments for RPC function - always pass both parameters explicitly
  const args: any = {};
  if (yearParam) {
    args.year_input = parseInt(yearParam, 10);
  }
  // Always pass site_id_input, use null for "total" to avoid function ambiguity
  args.site_id_input = (siteParam && siteParam !== 'total') ? parseInt(siteParam, 10) : null;

  const { data, error } = await supabase.rpc('dnrec_report', args);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  // Get site name for PDF title if filtering by site
  let siteName = null;
  if (siteParam && siteParam !== 'total') {
    const { data: siteData } = await supabase
      .from('Site')
      .select('site_name')
      .eq('site_id', siteParam)
      .single();
    siteName = siteData?.site_name || null;
  }

  const pdf = await renderToBuffer(
    <DnrecPdf 
      rows={data || []} 
      year={yearParam ? Number(yearParam) : 'current'}
      siteName={siteName}
    />
  );

  return new NextResponse(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="dnrec-report-${yearParam ?? 'current'}${siteName ? `-${siteName.replace(/\s+/g, '_')}` : ''}.pdf"`,
    },
  });
}

