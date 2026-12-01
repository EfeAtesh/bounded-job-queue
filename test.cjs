const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer } = require('./app.cjs');

test('full queue refuses extra requests and resumes admitting after a job finishes', async t => {
  const jobs = [];
  const server = createServer({
    processJob: () => new Promise(resolve => jobs.push(resolve)),
  }).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  async function submit() {
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/jobs', { method: 'POST' });
    await response.text();
    return response;
  }
  assert.equal((await submit()).status, 202);
  assert.equal((await submit()).status, 202);
  const refused = await submit();
  assert.equal(refused.status, 503);
  assert.equal(refused.headers.get('retry-after'), '1');
  jobs.shift()();
  assert.equal((await submit()).status, 202);
  jobs.shift()();
  await Promise.resolve();
  jobs.shift()();
});
