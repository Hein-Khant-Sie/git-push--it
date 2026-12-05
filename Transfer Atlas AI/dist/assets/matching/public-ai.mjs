import { aiEndpoint } from './ai-config.mjs';

export const aiAvailable = typeof aiEndpoint === 'string' && /^\/(?![\/\\])/.test(aiEndpoint);

export async function explainPublicRequirements(schoolId, programId, locale) {
  if (!aiAvailable) throw new Error('AI endpoint is disabled.');
  const endpoint = new URL(aiEndpoint, location.origin);
  if (endpoint.origin !== location.origin) throw new Error('Expected a same-origin AI endpoint.');
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(30_000),
    body: JSON.stringify({
      school_id: schoolId, program_id: programId, locale, task: 'explain_public_requirements',
    }),
  });
  if (!response.ok) throw new Error('AI endpoint did not return an explanation.');
  const body = await response.json();
  if (typeof body.explanation !== 'string' || !body.explanation.trim() || body.explanation.length > 12000) {
    throw new Error('Invalid AI response.');
  }
  return body.explanation;
}
