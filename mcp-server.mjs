#!/usr/bin/env node
/**
 * Standard stdio MCP server for @local/dsh-mcp-bridge.
 *
 * - Captures external agent identity automatically from MCP `initialize`
 *   (`params.clientInfo.name` & `version`) and registers it in DSH Bridge.
 * - Connects directly to a running `dsh web` or `dsh desktop` instance when open
 *   (zero cold-start + live split-pane visibility in DSH UI).
 * - Automatically boots a background `headless` bridge daemon when DSH GUI is
 *   closed, preserving identical model/permission rules and session history.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DAEMON_PATCH_PATH = path.join(__dirname, 'daemon.patch.yml');

function resolveDshCliLaunch() {
  const daemonArgs = ['--profile', 'headless', '--patch', DAEMON_PATCH_PATH];
  const makeLaunch = (binPath) => {
    if (/\.(m|c)?js$/i.test(binPath)) {
      return { command: process.execPath, args: [binPath, ...daemonArgs], shell: false };
    }
    return {
      command: binPath,
      args: daemonArgs,
      shell: process.platform === 'win32' && /\.(cmd|bat)$/i.test(binPath),
    };
  };

  // 1. Explicit env override
  const envBin = (process.env.DSH_CLI_BIN || '').trim();
  if (envBin) {
    if (!fs.existsSync(envBin)) {
      throw new Error(`DSH_CLI_BIN points to a missing path: ${envBin}`);
    }
    return makeLaunch(envBin);
  }

  // 2. Discover `dsh` in PATH
  const pathEnv = process.env.PATH || '';
  const pathDirs = pathEnv.split(path.delimiter).filter(Boolean);
  const candidates = process.platform === 'win32'
    ? ['dsh.exe', 'dsh.cmd', 'dsh.bat', 'dsh']
    : ['dsh'];
  for (const dir of pathDirs) {
    for (const name of candidates) {
      const full = path.join(dir, name);
      if (fs.existsSync(full)) return makeLaunch(full);
    }
  }

  // 3. Relative local deepseek-harness source checkout (sibling / parent workspace)
  const localCheckouts = [
    path.resolve(__dirname, '../deepseek-harness/apps/cli/lib/bin.js'),
    path.resolve(__dirname, '../../deepseek-harness/apps/cli/lib/bin.js'),
  ];
  for (const localBin of localCheckouts) {
    if (fs.existsSync(localBin)) return makeLaunch(localBin);
  }

  throw new Error(
    'DSH CLI binary not found. Open DSH (`dsh web` or `dsh desktop`), add `dsh` to PATH, or set `DSH_CLI_BIN` in your MCP server env.',
  );
}

const SERVER_INFO = {
  name: 'dsh-mcp-bridge',
  version: '1.0.0',
};

const TOOLS = [
  {
    name: 'dsh_status',
    description: 'Check DeepSeek Harness (dsh) bridge connectivity, active runtime mode (live GUI vs background headless), and the model, reasoning effort, and permission preset the user configured for this external agent in DSH.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: 'dsh_run',
    description: 'Delegate a coding, analysis, debugging, or review task to DeepSeek Harness (dsh). Model, reasoning effort, and sandbox permission preset are governed by the user in DSH External Bridge settings. Pass `sessionId` from a previous call to continue a multi-turn conversation.',
    inputSchema: {
      type: 'object',
      required: ['prompt'],
      properties: {
        prompt: {
          type: 'string',
          description: 'Clear task instructions or follow-up message for DeepSeek Harness.',
        },
        cwd: {
          type: 'string',
          description: 'Absolute working directory for the task. Defaults to the current process directory.',
        },
        sessionId: {
          type: 'string',
          description: 'Optional session ID from an earlier `dsh_run` call to continue the same conversation.',
        },
      },
      additionalProperties: false,
    },
  },
];

function resolveDshHome() {
  if (process.env.DSH_HOME && process.env.DSH_HOME.trim() !== '') {
    return path.resolve(process.env.DSH_HOME);
  }
  return path.join(os.homedir(), '.dsh');
}

function normalizeCallerId(rawName) {
  const cleaned = String(rawName || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'external-agent';
}

function resolveCallerIdentity(clientInfo) {
  const rawName = clientInfo && typeof clientInfo.name === 'string' ? clientInfo.name.trim() : '';
  const rawVersion = clientInfo && typeof clientInfo.version === 'string' ? clientInfo.version.trim() : '';
  const hint = (process.env.DSH_BRIDGE_CALLER_HINT || '').trim();

  const genericNames = new Set(['', 'mcp', 'mcp-client', 'client', 'stdio-client', 'unknown']);
  const chosenName = (!genericNames.has(rawName.toLowerCase()) ? rawName : (hint || rawName || 'external-agent'));
  return {
    callerId: normalizeCallerId(chosenName),
    callerName: chosenName,
    version: rawVersion,
  };
}

function ensureRegisteredInStateFile(dshHome, caller) {
  const bridgeDir = path.join(dshHome, 'dsh-mcp-bridge');
  const statePath = path.join(bridgeDir, 'state.json');
  fs.mkdirSync(bridgeDir, { recursive: true });
  let current = {
    version: 1,
    enabled: true,
    defaults: {
      followDshModel: true,
      provider: '',
      model: '',
      followDshPermission: true,
      permission: 'workspace-write',
    },
    agents: {},
    sessions: [],
  };
  try {
    if (fs.existsSync(statePath)) {
      const parsed = JSON.parse(fs.readFileSync(statePath, 'utf8'));
      current = {
        ...current,
        ...parsed,
        defaults: { ...current.defaults, ...(parsed.defaults || {}) },
        agents: parsed.agents && typeof parsed.agents === 'object' ? parsed.agents : {},
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      };
    }
  } catch {}

  const now = new Date().toISOString();
  const existing = current.agents[caller.callerId];
  if (!existing) {
    current.agents[caller.callerId] = {
      id: caller.callerId,
      name: caller.callerName,
      version: caller.version || '',
      enabled: true,
      followDefaultModel: true,
      provider: '',
      model: '',
      followDefaultPermission: true,
      permission: 'workspace-write',
      firstSeenAt: now,
      lastSeenAt: now,
      callCount: 0,
    };
  } else {
    existing.name = caller.callerName || existing.name;
    if (caller.version) existing.version = caller.version;
    existing.lastSeenAt = now;
  }

  const tmp = `${statePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, JSON.stringify(current, null, 2), 'utf8');
  fs.renameSync(tmp, statePath);
}

async function httpJson(port, token, method, route, body, timeoutMs = 600_000, signal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error(`Timeout after ${timeoutMs}ms`)), timeoutMs);
  if (typeof timer.unref === 'function') timer.unref();
  const onAbort = () => controller.abort(signal.reason || new Error('Cancelled'));
  if (signal) signal.addEventListener('abort', onAbort, { once: true });

  try {
    const res = await fetch(`http://127.0.0.1:${port}${route}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal,
    });
    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error(`Invalid JSON from DSH bridge (${res.status}): ${text.slice(0, 200)}`);
    }
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || `DSH bridge error (HTTP ${res.status})`);
    }
    return data;
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onAbort);
  }
}

async function discoverLiveRuntime(dshHome) {
  const runtimesDir = path.join(dshHome, 'dsh-mcp-bridge', 'runtimes');
  let entries = [];
  try {
    entries = await fsp.readdir(runtimesDir);
  } catch {
    return null;
  }

  const candidates = [];
  for (const name of entries) {
    if (!name.endsWith('.json')) continue;
    const fullPath = path.join(runtimesDir, name);
    try {
      const parsed = JSON.parse(await fsp.readFile(fullPath, 'utf8'));
      if (parsed && parsed.port && parsed.token) {
        candidates.push({ ...parsed, filePath: fullPath });
      }
    } catch {
      await fsp.rm(fullPath, { force: true }).catch(() => {});
    }
  }

  // Always prefer live GUI (`web` / `desktop`) over headless daemon, newest first.
  candidates.sort((a, b) => {
    if (Boolean(a.isGui) !== Boolean(b.isGui)) return a.isGui ? -1 : 1;
    return String(b.startedAt || '').localeCompare(String(a.startedAt || ''));
  });

  for (const cand of candidates) {
    try {
      const health = await httpJson(cand.port, cand.token, 'GET', '/health', undefined, 800);
      if (health && health.ok) {
        return cand;
      }
    } catch {
      await fsp.rm(cand.filePath, { force: true }).catch(() => {});
    }
  }
  return null;
}

let spawningDaemonPromise = null;

async function ensureBridgeRuntime(dshHome) {
  const live = await discoverLiveRuntime(dshHome);
  if (live) return live;

  if (spawningDaemonPromise) return spawningDaemonPromise;

  spawningDaemonPromise = (async () => {
    const launch = resolveDshCliLaunch();
    const child = spawn(
      launch.command,
      launch.args,
      {
        cwd: process.cwd(),
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
        shell: launch.shell,
        env: {
          ...process.env,
          DSH_MCP_BRIDGE_DAEMON: '1',
        },
      },
    );
    child.unref();

    const deadline = Date.now() + 20_000;
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 250));
      const found = await discoverLiveRuntime(dshHome);
      if (found) return found;
    }
    throw new Error('Timed out waiting for DSH headless bridge daemon to start.');
  })().finally(() => {
    spawningDaemonPromise = null;
  });

  return spawningDaemonPromise;
}

function startMcpStdioServer() {
  const dshHome = resolveDshHome();
  let caller = {
    callerId: normalizeCallerId(process.env.DSH_BRIDGE_CALLER_HINT || 'external-agent'),
    callerName: (process.env.DSH_BRIDGE_CALLER_HINT || 'external-agent').trim(),
    version: '',
  };
  const inFlight = new Map();

  function sendJson(msg) {
    try {
      process.stdout.write(`${JSON.stringify(msg)}\n`);
    } catch {}
  }

  function sendResult(id, result) {
    sendJson({ jsonrpc: '2.0', id, result });
  }

  function sendError(id, code, message) {
    sendJson({ jsonrpc: '2.0', id, error: { code, message } });
  }

  async function handleToolCall(params, signal) {
    const toolName = params && typeof params.name === 'string' ? params.name : '';
    const args = (params && params.arguments && typeof params.arguments === 'object') ? params.arguments : {};

    if (toolName === 'dsh_status') {
      const runtime = await ensureBridgeRuntime(dshHome);
      const status = await httpJson(runtime.port, runtime.token, 'POST', '/status', caller, 10_000, signal);
      return {
        content: [{ type: 'text', text: JSON.stringify(status, null, 2) }],
      };
    }

    if (toolName === 'dsh_run') {
      const prompt = typeof args.prompt === 'string' ? args.prompt.trim() : '';
      if (!prompt) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'Error: `prompt` must be a non-empty string.' }],
        };
      }
      const runtime = await ensureBridgeRuntime(dshHome);
      const result = await httpJson(
        runtime.port,
        runtime.token,
        'POST',
        '/dispatch',
        {
          ...caller,
          prompt,
          cwd: typeof args.cwd === 'string' && args.cwd.trim() ? args.cwd.trim() : process.cwd(),
          ...(typeof args.sessionId === 'string' && args.sessionId.trim() ? { sessionId: args.sessionId.trim() } : {}),
        },
        600_000,
        signal,
      );

      const headerLine = [
        `[DSH Session: ${result.sessionId}]`,
        `[Runtime: ${runtime.profile}${runtime.isGui ? ' (live GUI)' : ' (background)'}]`,
        `[Model: ${result.model.provider}/${result.model.model}${result.model.reasoningEffort ? ` (${result.model.reasoningEffort})` : ''}]`,
        `[Permission: ${result.permission}]`,
      ].join(' ');

      return {
        isError: !result.ok,
        content: [
          {
            type: 'text',
            text: `${headerLine}\n\n${result.reply || `(Turn finished with status: ${result.turnReason})`}`,
          },
        ],
      };
    }

    return {
      isError: true,
      content: [{ type: 'text', text: `Unknown tool: ${toolName}` }],
    };
  }

  async function dispatchRpc(message) {
    if (!message || typeof message !== 'object') return;
    const { id, method, params } = message;

    if (method === 'notifications/cancelled') {
      const reqId = params && params.requestId;
      const ctrl = reqId !== undefined ? inFlight.get(reqId) : undefined;
      if (ctrl) ctrl.abort(new Error('Cancelled by MCP client'));
      return;
    }

    if (id === undefined) {
      // Other notifications (e.g. `notifications/initialized`) require no response.
      return;
    }

    if (method === 'initialize') {
      caller = resolveCallerIdentity(params && params.clientInfo);
      try {
        ensureRegisteredInStateFile(dshHome, caller);
      } catch {}
      // Also notify live DSH GUI immediately if open (non-blocking).
      void discoverLiveRuntime(dshHome).then((live) => {
        if (live) {
          return httpJson(live.port, live.token, 'POST', '/register', caller, 2000).catch(() => {});
        }
      });

      const requestedVersion = (params && typeof params.protocolVersion === 'string' && params.protocolVersion)
        ? params.protocolVersion
        : '2024-11-05';
      sendResult(id, {
        protocolVersion: requestedVersion,
        capabilities: {
          tools: {},
        },
        serverInfo: SERVER_INFO,
      });
      return;
    }

    if (method === 'ping') {
      sendResult(id, {});
      return;
    }

    if (method === 'tools/list') {
      sendResult(id, { tools: TOOLS });
      return;
    }

    if (method === 'tools/call') {
      const ctrl = new AbortController();
      inFlight.set(id, ctrl);
      try {
        const res = await handleToolCall(params, ctrl.signal);
        sendResult(id, res);
      } catch (err) {
        sendResult(id, {
          isError: true,
          content: [{ type: 'text', text: `DSH Bridge Error: ${err instanceof Error ? err.message : String(err)}` }],
        });
      } finally {
        inFlight.delete(id);
      }
      return;
    }

    sendError(id, -32601, `Method not found: ${method}`);
  }

  process.stdout.on('error', () => {});
  let buffer = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      try {
        const parsed = JSON.parse(line);
        void dispatchRpc(parsed);
      } catch {
        sendError(null, -32700, 'Parse error');
      }
    }
  });
}

async function runCliMode(argv) {
  let callerName = process.env.DSH_BRIDGE_CALLER_HINT || 'cli-caller';
  let cwd = process.cwd();
  let sessionId;
  const promptParts = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--caller' && argv[i + 1]) {
      callerName = argv[++i];
    } else if (arg === '--cwd' && argv[i + 1]) {
      cwd = path.resolve(argv[++i]);
    } else if (arg === '--session' && argv[i + 1]) {
      sessionId = argv[++i];
    } else if (arg === '--status') {
      const dshHome = resolveDshHome();
      const runtime = await ensureBridgeRuntime(dshHome);
      const caller = { callerId: normalizeCallerId(callerName), callerName, version: 'cli' };
      const status = await httpJson(runtime.port, runtime.token, 'POST', '/status', caller, 10_000);
      console.log(JSON.stringify(status, null, 2));
      return;
    } else {
      promptParts.push(arg);
    }
  }

  const prompt = promptParts.join(' ').trim();
  if (!prompt) {
    console.error('Usage: node mcp-server.mjs --cli [--caller <name>] [--cwd <dir>] [--session <id>] "<prompt>"');
    process.exit(1);
  }
  const dshHome = resolveDshHome();
  const caller = { callerId: normalizeCallerId(callerName), callerName, version: 'cli' };
  ensureRegisteredInStateFile(dshHome, caller);
  const runtime = await ensureBridgeRuntime(dshHome);
  const result = await httpJson(runtime.port, runtime.token, 'POST', '/dispatch', {
    ...caller,
    prompt,
    cwd,
    ...(sessionId ? { sessionId } : {}),
  });
  console.log(JSON.stringify(result, null, 2));
}

const cliIdx = process.argv.indexOf('--cli');
if (cliIdx !== -1) {
  runCliMode(process.argv.slice(cliIdx + 1)).catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
} else {
  startMcpStdioServer();
}
