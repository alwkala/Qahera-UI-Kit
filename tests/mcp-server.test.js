'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { spawn } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const { handleRpcMessage, startMcpServer } = require('../cli/mcp-server');

const BIN = path.resolve(__dirname, '..', 'bin', 'qahera.js');
const PKG_VERSION = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '..', 'package.json'), 'utf8')
).version;

function callMcpStdio(requests) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [BIN, 'mcp', '--quiet'], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`MCP test timed out. stderr=${stderr}`));
    }, 8000);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
      const lines = stdout.trim().split('\n').filter(Boolean);
      if (lines.length >= requests.length) {
        clearTimeout(timer);
        child.kill();
        resolve(lines.map((l) => JSON.parse(l)));
      }
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString('utf8');
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });

    for (const req of requests) {
      child.stdin.write(JSON.stringify(req) + '\n');
    }
  });
}

function httpRequest(port, method, reqPath, body) {
  return new Promise((resolve, reject) => {
    const payload = body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: reqPath,
        method,
        headers: payload
          ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
          : {},
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => resolve({ status: res.statusCode, body: data }));
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

describe('MCP Server JSON-RPC (7 canonical tools + errors + transports)', () => {
  it('responds to tools/list with all 7 tools over stdio', async () => {
    const [initRes, listRes] = await callMcpStdio([
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2024-11-05',
          capabilities: {},
          clientInfo: { name: 'test', version: '1.0' },
        },
      },
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
    ]);
    assert.equal(initRes.id, 1);
    assert.equal(initRes.result.serverInfo.version, PKG_VERSION);
    const names = listRes.result.tools.map((t) => t.name);
    for (const expected of [
      'qahera_list',
      'qahera_get_component',
      'qahera_search_tokens',
      'qahera_get_pattern',
      'qahera_get_theme',
      'qahera_audit_code',
      'qahera_compose_screen',
    ]) {
      assert.ok(names.includes(expected), `Missing MCP tool: ${expected}`);
    }
  });

  it('exercises all 7 canonical tools in-process via handleRpcMessage', () => {
    const callTool = (id, name, args) =>
      handleRpcMessage({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: args } });

    const listRes = callTool(1, 'qahera_list', { category: 'components' });
    assert.ok(listRes.result && !listRes.result.isError);

    const compRes = callTool(2, 'qahera_get_component', { name: 'stat-card', target: 'react' });
    assert.ok(compRes.result && !compRes.result.isError);
    assert.ok(JSON.stringify(compRes.result).includes('StatCard'));

    const tokenRes = callTool(3, 'qahera_search_tokens', { query: 'inverse' });
    assert.ok(tokenRes.result && !tokenRes.result.isError);
    assert.ok(JSON.stringify(tokenRes.result).includes('inverse'));

    const patternRes = callTool(4, 'qahera_get_pattern', { name: 'app-shell-dashboard' });
    assert.ok(patternRes.result && !patternRes.result.isError);

    const themeRes = callTool(5, 'qahera_get_theme', { name: 'manial' });
    assert.ok(themeRes.result && !themeRes.result.isError);
    assert.ok(JSON.stringify(themeRes.result).toLowerCase().includes('manial'));

    const auditClean = callTool(6, 'qahera_audit_code', {
      code: '<button class="qhr-btn qhr-btn--primary">حفظ</button>',
      filename: 'ok.html',
    });
    assert.ok(auditClean.result && !auditClean.result.isError);

    const auditBad = callTool(7, 'qahera_audit_code', {
      code: '<div style="font-family: Amiri; margin-left: 10px;">خطأ</div>',
      filename: 'bad.html',
    });
    const badText = JSON.stringify(auditBad.result).toLowerCase();
    assert.ok(badText.includes('amiri') || badText.includes('margin-left') || badText.includes('violation'));

    const composeRes = callTool(8, 'qahera_compose_screen', {
      description: 'executive dashboard with stat cards',
      target: 'html',
      theme: 'manial',
    });
    assert.ok(composeRes.result && !composeRes.result.isError);
    assert.ok(JSON.stringify(composeRes.result).includes('qhr-'));
  });

  it('returns structured errors for unknown methods, unknown tools, and missing themes', () => {
    const unknownMethod = handleRpcMessage({
      jsonrpc: '2.0',
      id: 90,
      method: 'nonexistent/method',
      params: {},
    });
    assert.ok(unknownMethod.error);

    const unknownTool = handleRpcMessage({
      jsonrpc: '2.0',
      id: 91,
      method: 'tools/call',
      params: { name: 'does_not_exist', arguments: {} },
    });
    assert.ok(unknownTool.result?.isError || unknownTool.error);

    const missingTheme = handleRpcMessage({
      jsonrpc: '2.0',
      id: 92,
      method: 'tools/call',
      params: { name: 'qahera_get_theme', arguments: { name: 'atlantis-nonexistent' } },
    });
    assert.ok(
      missingTheme.result?.isError ||
        /not found|unknown|error/i.test(JSON.stringify(missingTheme.result || {}))
    );
  });

  it('serves /health, JSON-RPC POST, and 400 on invalid JSON over HTTP transport', async () => {
    const server = startMcpServer({ mode: 'http', port: 0, quiet: true });
    await new Promise((resolve) => server.once('listening', resolve));
    const port = server.address().port;

    try {
      const health = await httpRequest(port, 'GET', '/health');
      assert.equal(health.status, 200);
      const healthJson = JSON.parse(health.body);
      assert.equal(healthJson.version, PKG_VERSION);

      const rpc = await httpRequest(port, 'POST', '/', {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/list',
        params: {},
      });
      assert.equal(rpc.status, 200);
      const rpcJson = JSON.parse(rpc.body);
      assert.equal(rpcJson.result.tools.length, 7);

      const bad = await httpRequest(port, 'POST', '/', '{invalid json');
      assert.equal(bad.status, 400);
      assert.equal(JSON.parse(bad.body).error.code, -32700);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
