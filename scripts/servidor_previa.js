const http = require('node:http');
const { spawn } = require('node:child_process');
const path = require('node:path');

// A prévia encaminha as consultas para o backend local.
const expo = spawn(process.execPath, [
  path.join(__dirname, '../node_modules/expo/bin/cli'),
  'start', '--web', '--localhost', '--port', '8090',
], {
  stdio: 'inherit',
  env: { ...process.env, CI: '1', BROWSER: 'none', EXPO_NO_TELEMETRY: '1' },
});

const servidor = http.createServer((req, res) => {
  const consulta = req.url.startsWith('/api/');
  const destino = http.request({
    hostname: '127.0.0.1',
    port: consulta ? (process.env.API_PORTA || 3000) : 8090,
    path: consulta ? req.url.slice(4) : req.url,
    method: req.method,
    headers: req.headers,
  }, resposta => {
    res.writeHead(resposta.statusCode, resposta.headers);
    resposta.pipe(res);
  });
  destino.on('error', () => { res.writeHead(502); res.end(); });
  req.pipe(destino);
});

servidor.listen(8091, '127.0.0.1', () => console.log('Prévia em http://localhost:8091'));
expo.on('exit', () => servidor.close());
process.on('SIGINT', () => { expo.kill(); servidor.close(); });
process.on('SIGTERM', () => { expo.kill(); servidor.close(); });
