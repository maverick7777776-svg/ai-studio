// The studio runner is synchronous, so the HTTP fixture needs its own event loop.
import http from 'node:http';
import { parentPort } from 'node:worker_threads';
const server = http.createServer((_req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<html><body><h1>看板</h1><nav id="menu" style="position:absolute;left:1500px;width:200px">選單</nav></body></html>');
});
server.listen(0, '127.0.0.1', () => parentPort.postMessage('http://127.0.0.1:' + server.address().port + '/menu.html'));
