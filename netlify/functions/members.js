const { getStore } = require('@netlify/blobs');

const ADMIN_PASS = process.env.ADMIN_PASS || 'gtm2025';

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  /* ── GET: return stored members ── */
  if (event.httpMethod === 'GET') {
    try {
      const store = getStore('gymdata');
      const data  = await store.get('members', { type: 'text' });
      return { statusCode: 200, headers, body: data || '[]' };
    } catch (e) {
      /* Nothing stored yet — return empty array, not an error */
      return { statusCode: 200, headers, body: '[]' };
    }
  }

  /* ── POST: save members ── */
  if (event.httpMethod === 'POST') {
    let body;
    try {
      body = JSON.parse(event.body || '{}');
    } catch {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Bad request body.' }) };
    }

    if (body.password !== ADMIN_PASS)
      return { statusCode: 401, headers, body: JSON.stringify({ error: 'Incorrect password.' }) };

    if (!Array.isArray(body.data) || body.data.length === 0)
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'No member data received.' }) };

    try {
      const store = getStore('gymdata');
      await store.set('members', JSON.stringify(body.data));
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true, count: body.data.length }) };
    } catch (e) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'Storage error: ' + e.message }) };
    }
  }

  return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed.' }) };
};
