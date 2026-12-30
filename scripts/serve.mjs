import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { extname, join, relative, sep, isAbsolute } from 'node:path';

const root = await realpath(new URL('../public/', import.meta.url));
const host = '127.0.0.1';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  function error(code, text) {
    res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(text);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return error(405, '仅支持读取静态文件');
  }

  try {
    const raw = req.url.split('?')[0];
    const path = decodeURIComponent(raw);
    if (!path.startsWith('/') || path.includes('//') || path.includes('\\') ||
        path.includes('\0') || path.split('/').some(part => part.startsWith('.'))) {
      return error(404, '未找到文件');
    }

    const name = path.endsWith('/') ? path + 'index.html' : path;
    // 解析符号链接后再次检查，避免读取 public 之外的文件和隐藏目录。
    const file = await realpath(join(root, name));
    const local = relative(root, file);
    if (isAbsolute(local) || local.split(sep).some(part => part.startsWith('.'))) {
      return error(404, '未找到文件');
    }
    const info = await stat(file);
    if (info.isDirectory() && !path.endsWith('/')) {
      res.writeHead(302, { Location: raw + '/' });
      return res.end();
    }
    if (!info.isFile()) return error(404, '未找到文件');

    const body = req.method === 'HEAD' ? undefined : await readFile(file);
    res.writeHead(200, {
      'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': body?.length ?? info.size
    });
    res.end(body);
  } catch (err) {
    if (err instanceof URIError) return error(400, '路径格式错误');
    if (['ENOENT', 'ENOTDIR', 'EACCES'].includes(err.code)) return error(404, '未找到文件');
    error(500, '读取文件失败');
  }
});

const args = process.argv.slice(2);
const input = args[0] === '--port' ? args[1] ?? '' : args[0]?.replace(/^--port=/, '') ?? process.env.PORT;
let port = Number(input ?? 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('请指定 1 至 65535 之间的端口，例如 npm start -- --port 5000');
  process.exit(1);
}
server.on('error', err => {
  if (err.code === 'EADDRINUSE' && input === undefined && port < 4193) {
    server.listen(++port, host);
    return;
  }
  console.error('无法监听端口 ' + port + '，请用 npm start -- --port 5000 指定其他端口。');
  process.exitCode = 1;
});
server.on('listening', () => {
  console.log('捏捏岛本地预览  http://' + host + ':' + port + '/');
  console.log('按 Ctrl+C 停止预览。');
});
server.listen(port, host);
