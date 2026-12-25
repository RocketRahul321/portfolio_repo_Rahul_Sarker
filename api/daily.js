// One AI-written security note per Dhaka day. The key stays on the server (AI_API_KEY in Vercel).
// The response is cached at the CDN until midnight, so visitors do not trigger extra AI calls.
import Anthropic from '@anthropic-ai/sdk';

export const config = { maxDuration: 60 };

const FIELDS = { title: 70, tip: 320, question: 200, answer: 240 };
const THEMES = ['navy', 'black', 'blue', 'red'];
const schema = {
  type: 'object',
  properties: { ...Object.fromEntries(Object.keys(FIELDS).map(k => [k, { type: 'string' }])), theme: { type: 'string', enum: THEMES } },
  required: [...Object.keys(FIELDS), 'theme'],
  additionalProperties: false
};
// Other providers that speak the OpenAI chat format, recognised by key prefix.
const OTHERS = [
  ['AIza', 'https://generativelanguage.googleapis.com/v1beta/openai', 'gemini-flash-lite-latest'],
  ['AQ.', 'https://generativelanguage.googleapis.com/v1beta/openai', 'gemini-flash-lite-latest'],
  ['gsk_', 'https://api.groq.com/openai/v1', ''],
  ['sk-', 'https://api.openai.com/v1', '']
];

const prompt = date => `Write the daily note for a web security portfolio. Date: ${date}.
Topic: one defensive habit for web developers or everyday users. Vary the topic by date.
State only well-established facts: no news, statistics, CVE numbers or named incidents, and nothing about the site owner.
title: at most 60 characters, an instruction. tip: at most two sentences. question: one short quiz question on the topic. answer: one or two sentences. theme: the site colour for today.
Plain English, no markdown.`;

async function ask(key, date) {
  if (key.startsWith('sk-ant-')) {
    const client = new Anthropic({ apiKey: key, timeout: 45_000, maxRetries: 0 });
    const res = await client.beta.messages.create({
      model: process.env.AI_MODEL || 'claude-opus-5-6',
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: { type: 'json_schema', schema } },
      messages: [{ role: 'user', content: prompt(date) }]
    });
    if (res.stop_reason !== 'end_turn') throw new Error(`stopped: ${res.stop_reason}`);
    return res.content.filter(b => b.type === 'text').map(b => b.text).join('');
  }
  const [, base, fallback] = OTHERS.find(([p]) => key.startsWith(p)) || [];
  const url = process.env.AI_BASE_URL || base, model = process.env.AI_MODEL || fallback;
  if (!url || !model) throw new Error('set AI_MODEL, and AI_BASE_URL for an unrecognised key');
  const r = await fetch(`${url}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(45_000),
    body: JSON.stringify({ model, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: `${prompt(date)}\nReply with one JSON object with the keys title, tip, question, answer and theme (one of ${THEMES.join(', ')}).` }] })
  });
  if (!r.ok) throw new Error(`provider answered ${r.status}`);
  return (await r.json()).choices[0].message.content;
}

export function clean(text) {
  const raw = JSON.parse(text), note = {};
  for (const [k, max] of Object.entries(FIELDS)) {
    if (typeof raw[k] !== 'string' || !raw[k].trim() || raw[k].length > max * 2) throw new Error(`bad field: ${k}`);
    note[k] = raw[k].trim();
  }
  note.theme = THEMES.includes(raw.theme) ? raw.theme : 'navy';
  return note;
}

let memo = {};
export default async function handler(req, res) {
  // A query string would make a new cache entry, and so a new paid call.
  if (req.method !== 'GET' || req.url.includes('?')) return res.status(400).end();
  const key = process.env.AI_API_KEY?.trim();
  if (!key) return res.status(204).end();
  const now = Date.now() + 6 * 36e5;                       // Dhaka is UTC+6, no daylight saving
  const date = new Date(now).toISOString().slice(0, 10);
  const left = Math.max(60, Math.ceil((864e5 - now % 864e5) / 1000));
  try {
    if (memo.date !== date) memo = { date, job: ask(key, date).then(clean) };
    const note = await memo.job;
    res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${left}, stale-while-revalidate=600`);
    return res.status(200).json(note);
  } catch (e) {
    memo = {};
    console.error('daily note failed:', e.message);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=900');  // wait before paying for a retry
    return res.status(204).end();
  }
}
