'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');

const BIN = path.resolve(__dirname, '..', 'bin', 'qahera.js');

function callMcp(requests) {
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
    child.stderr.on('data', (chunk) => { stderr += chunk.toString('utf8'); });
    child.on('error', (err) => { clearTimeout(timer); reject(err); });

    for (const req of requests) {
      child.stdin.write(JSON.stringify(req) + '\n');
    }
  });
}

describe('MCP Server JSON-RPC (7 canonical tools)', () => {
  it('responds to tools/list with all 7 tools', async () => {
    const [initRes, listRes] = await callMcp([
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } } },
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
    ]);
    assert.equal(initRes.id, 1);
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

  it('invokes qahera_list and qahera_get_theme for manial', async () => {
    const [listCall, themeCall] = await callMcp([
      { jsonrpc: '2.0', id: 10, method: 'tools/call', params: { name: 'qahera_list', arguments: {} } },
      { jsonrpc: '2.0', id: 11, method: 'tools/call', params: { name: 'qahera_get_theme', arguments: { name: 'manial' } } },
    ]);
    assert.ok(listCall.result && !listCall.result.isError);
    assert.ok(themeCall.result && !themeCall.result.isError);
    const themeText = JSON.stringify(themeCall.result);
    assert.ok(themeText.toLowerCase().includes('manial'));
  });
});
