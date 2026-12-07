const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer } = require('./app.cjs');


test('bounded job queue', async (t) => {
  let jobCount = 0;
  const processJob = async () => {
    jobCount++;
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate job processing time
  };

  const server = createServer({ processJob });
  server.listen(0);
  await once(server, 'listening');
  const port = server.address().port;

  const http = require('node:http');

  //Send jobs to the server
  const sendJob = () => {
    return new Promise((resolve, reject) => {
      const req = http.request({ method: 'POST', port, path: '/jobs' }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          resolve({ statusCode: res.statusCode, body: data });
        });
      });
      req.on('error', reject);
      req.end();
    });
  };

  // Send 5 jobs, expecting the first 2 to be accepted and the next 3 to be rejected
  const results = await Promise.all([
    sendJob(),
    sendJob(),
    sendJob(),
    sendJob(),
    sendJob()
  ]);

  assert.strictEqual(results[0].statusCode, 202);
  assert.strictEqual(results[1].statusCode, 202);
  assert.strictEqual(results[2].statusCode, 503);
  assert.strictEqual(results[3].statusCode, 503);
  assert.strictEqual(results[4].statusCode, 503);

  // Wait for all jobs to finish processing
  await new Promise(resolve => setTimeout(resolve, 500));

  assert.strictEqual(jobCount, 2); // Only 2 jobs should have been processed

  server.close();
});