import { NextResponse } from 'next/server';
import { handleEnquiry } from '../../lib/contact-server';

export async function POST(
  request: Request,
): Promise<NextResponse<{ ok: true } | { error: string }>> {
  const { body, status } = await handleEnquiry(request);
  return NextResponse.json(body, { status });
}
