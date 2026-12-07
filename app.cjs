const http = require('node:http');
const { once } = require('node:events');

function createServer({ processJob }) {
  const queue = [];
  let processing = 0;
  const maxQueueSize = 1;

  const server = http.createServer(async (req, res) => {
    if (req.method === 'POST' && req.url === '/jobs') {
      if (queue.length >= maxQueueSize) {
        res.writeHead(503, { 'Retry-After': '1' });
        res.end('Queue is full');
        return;
      }
      queue.push(() => {
        processing++;
        processJob().then(() => {
          processing--;
          if (queue.length > 0) {
            const nextJob = queue.shift();
            nextJob();
          }
        });
      });
      res.writeHead(202);
      res.end('Job accepted');
      if (processing === 0) {
        const nextJob = queue.shift();
        nextJob();
      }
    } else {
      res.writeHead(404);
      res.end('Not Found');
    }
  });

  return server;
}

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

module.exports = { createServer };