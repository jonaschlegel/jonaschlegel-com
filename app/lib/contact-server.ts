export function mailSettings() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  return apiKey && to && from && !from.includes('.example')
    ? { apiKey, to, from }
    : null;
}

const MAX_FIELD_LENGTH = 5_000;

const clean = (value: unknown) =>
  typeof value === 'string' ? value.trim() : '';

/** Delivers project enquiries without exposing mail credentials to the client. */
export async function handleEnquiry(
  request: Request,
  settings = mailSettings(),
  send: typeof fetch = fetch,
): Promise<{ status: number; body: { ok: true } | { error: string } }> {
  const payload: unknown = await request.json().catch(() => null);
  if (!payload || typeof payload !== 'object') {
    return { body: { error: 'Invalid request.' }, status: 400 };
  }

  const data = payload as Record<string, unknown>;
  const website = clean(data.website);
  if (website) {
    return { body: { error: 'Please use the email link.' }, status: 400 };
  }

  const name = clean(data.name);
  const email = clean(data.email);
  const projectType = clean(data.projectType);
  const timeline = clean(data.timeline);
  const description = clean(data.description);

  if (
    !name ||
    !projectType ||
    !timeline ||
    !description ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return {
      body: { error: 'Please complete every required field.' },
      status: 400,
    };
  }

  if (
    [name, email, projectType, timeline, description].some(
      (value) => value.length > MAX_FIELD_LENGTH,
    ) ||
    /[\r\n]/.test(projectType)
  ) {
    return {
      body: { error: 'Check the length and format of your message.' },
      status: 400,
    };
  }

  if (!settings) {
    return {
      body: { error: 'Email delivery is not configured.' },
      status: 503,
    };
  }

  const { apiKey, to, from } = settings;
  const accepted = await submitEnquiry(send, request, apiKey, {
    from,
    to: [to],
    reply_to: email,
    subject: 'Project enquiry: ' + projectType,
    text: [name, email, projectType, timeline, description].join('\n\n'),
  });
  if (!accepted)
    {return { body: { error: 'Sending could not be confirmed.' }, status: 502 };}
  return { body: { ok: true }, status: 200 };
}

async function submitEnquiry(
  send: typeof fetch,
  request: Request,
  apiKey: string,
  message: Record<string, string | string[]>,
) {
  const requestId = request.headers.get('Idempotency-Key');
  try {
    const response = await send('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        ...(requestId && /^[a-f0-9-]{36}$/i.test(requestId)
          ? { 'Idempotency-Key': 'enquiry/' + requestId }
          : {}),
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return false;
    const result: unknown = await response.json();
    return (
      !!result &&
      typeof result === 'object' &&
      'id' in result &&
      typeof result.id === 'string' &&
      result.id.length > 0
    );
  } catch {
    return false;
  }
}
