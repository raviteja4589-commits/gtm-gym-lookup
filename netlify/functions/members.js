const { getStore } = require('@netlify/blobs');

const ADMIN_PASS = process.env.ADMIN_PASS || 'gtm2025';

exports.handler = async (event) => {
  const headers = { 'Content-Type': 'application/json' };

  const store = getStore('gymdata');

  /* GET — return stored member list */
  if (event.httpMethod === 'GET') {
    try {
      const data = await store.get('members', { type: 'text' });
      return { statusCode: 200, headers, body: data || '[]' };
    } catch {
      return { statusCode: 200, headers, body: '[]' };
    }
  }

  /* POST — save new member list (password required) */
  if (event.httpMethod === 'POST') {
    try {
      const { password, data } = JSON.parse(event.body || '{}');
      if (password !== ADMIN_PASS)
        return { statusCode: 401, headers, body: JSON.stringify({ error: 'Incorrect password.' }) };
      if (!Array.isArray(data) || !data.length)
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'No data provided.' }) };
      await store.set('members', JSON.stringify(data));
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true, count: data.length }) };
    } catch (e) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: e.message }) };
    }
  }

  return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
};
