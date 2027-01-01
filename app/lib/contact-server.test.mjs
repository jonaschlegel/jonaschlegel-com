import assert from 'node:assert/strict';
import test from 'node:test';
import { handleEnquiry } from './contact-server.ts';

const settings = {
  from: 'Site <site@example.org>',
  to: 'office@example.org',
  apiKey: 'mock',
};
const key = '11111111-1111-4111-a111-111111111111';
function enquiry(fields = {}) {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'Idempotency-Key': key },
    body: JSON.stringify({
      name: 'Test',
      email: 'visitor@example.org',
      description: 'A brief',
      projectType: 'Illustration',
      timeline: 'June',
      ...fields,
    }),
  });
}
await test('no mail configuration or invalid enquiry never contacts a provider', async () => {
  let calls = 0;
  const send = () => {
    calls++;
    return Promise.resolve(Response.json({ id: 'unexpected' }));
  };
  assert.equal((await handleEnquiry(enquiry(), null, send)).status, 503);
  for (const invalid of [
    { email: 'invalid' },
    { website: 'filled' },
    { description: 'x'.repeat(5001) },
    { description: ' ' },
  ]) {
    assert.equal(
      (await handleEnquiry(enquiry(invalid), settings, send)).status,
      400,
    );
  }
  assert.equal(calls, 0);
});
await test('the full brief and reply address reach the configured recipient with a stable retry key', async () => {
  const description = 'a'.repeat(5000);
  const requests = [];
  const send = (url, options) => {
    requests.push({ url, options });
    return Promise.resolve(Response.json({ id: 'mock-accepted' }));
  };
  for (let i = 0; i < 2; i++) {
    assert.deepEqual(
      await handleEnquiry(enquiry({ description }), settings, send),
      { status: 200, body: { ok: true } },
    );
  }
  for (const { options } of requests) {
    const body = JSON.parse(options.body);
    assert.deepEqual(body.to, [settings.to]);
    assert.equal(body.reply_to, 'visitor@example.org');
    assert.ok(body.text.endsWith(description));
    assert.equal(options.headers['Idempotency-Key'], 'enquiry/' + key);
  }
});
await test('a rejection, missing confirmation or network failure never reports success', async () => {
  for (const send of [
    () => Promise.resolve(Response.json({ error: 'no' }, { status: 403 })),
    () => Promise.resolve(Response.json({})),
    () => Promise.reject(new Error('offline')),
  ]) {
    const result = await handleEnquiry(enquiry(), settings, send);
    assert.equal(result.status, 502);
    assert.ok('error' in result.body);
  }
});
