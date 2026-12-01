const http = require('node:http');
const { randomUUID } = require('node:crypto');

function createServer({ capacity = 2, processJob = () => new Promise(resolve => setTimeout(resolve, 1000)) } = {}) {
  const waiting = [];
  let running = false;

  async function drain() {
    if (running || waiting.length === 0) return;
    running = true;
    try {
      await processJob(waiting.shift());
    } catch (error) {
      console.error('Job failed:', error.message);
    } finally {
      running = false;
      void drain();
    }
  }

  return http.createServer((req, res) => {
    if (req.method !== 'POST' || req.url !== '/jobs') {
      res.writeHead(404).end();
      return;
    }
    if (waiting.length + Number(running) >= capacity) {
      res.writeHead(503, { 'Retry-After': '1' }).end('Queue full\n');
      return;
    }
    waiting.push(randomUUID());
    void drain();
    res.writeHead(202).end('Queued\n');
  });
}

if (require.main === module) {
  createServer().listen(3000, '127.0.0.1', () => console.log('http://localhost:3000/jobs'));
}

module.exports = { createServer };
