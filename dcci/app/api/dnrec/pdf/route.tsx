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
  const args = yearParam ? { year_input: parseInt(yearParam, 10) } : {};

  const { data, error } = await supabase.rpc('dnrec_report', args);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  const pdf = await renderToBuffer(
    <DnrecPdf rows={data || []} year={yearParam ? Number(yearParam) : 'current'} />
  );

  return new NextResponse(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="dnrec-report-${yearParam ?? 'current'}.pdf"`,
    },
  });
}

