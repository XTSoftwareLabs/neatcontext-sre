#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { spawn } = require("node:child_process");

const serverPath = path.join(__dirname, "server.cjs");
const child = spawn(process.execPath, [serverPath], {
  stdio: ["pipe", "pipe", "pipe"],
});

let buffer = Buffer.alloc(0);
let nextId = 1;
const pending = new Map();

child.stdout.on("data", (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  readFrames();
});

child.stderr.on("data", (chunk) => {
  process.stderr.write(chunk);
});

child.on("exit", (code) => {
  if (code !== 0 && pending.size > 0) {
    for (const { reject } of pending.values()) {
      reject(new Error(`Server exited with code ${code}`));
    }
  }
});

function readFrames() {
  while (true) {
    const headerEnd = buffer.indexOf("\r\n\r\n");
    if (headerEnd === -1) return;

    const header = buffer.slice(0, headerEnd).toString("utf8");
    const match = header.match(/Content-Length:\s*(\d+)/i);
    assert.ok(match, "Response must include Content-Length");

    const length = Number(match[1]);
    const start = headerEnd + 4;
    const end = start + length;
    if (buffer.length < end) return;

    const message = JSON.parse(buffer.slice(start, end).toString("utf8"));
    buffer = buffer.slice(end);

    const waiter = pending.get(message.id);
    if (waiter) {
      pending.delete(message.id);
      waiter.resolve(message);
    }
  }
}

function call(method, params) {
  const id = nextId++;
  const request = {
    jsonrpc: "2.0",
    id,
    method,
    ...(params ? { params } : {}),
  };
  const body = JSON.stringify(request);
  child.stdin.write(
    `Content-Length: ${Buffer.byteLength(body, "utf8")}\r\n\r\n${body}`
  );

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Timed out waiting for ${method}`));
    }, 3000);

    pending.set(id, {
      resolve: (message) => {
        clearTimeout(timer);
        resolve(message);
      },
      reject: (error) => {
        clearTimeout(timer);
        reject(error);
      },
    });
  });
}

(async () => {
  try {
    const initialized = await call("initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "smoke-test", version: "1.0.0" },
    });

    assert.equal(initialized.result.protocolVersion, "2024-11-05");
    assert.equal(initialized.result.serverInfo.name, "github-docs-operations");

    const listed = await call("tools/list");
    const names = listed.result.tools.map((tool) => tool.name);

    assert.deepEqual(names, [
      "docsops_get_github_status",
      "docsops_get_repository_state",
      "docsops_list_workflow_runs",
      "docsops_get_workflow_run",
      "docsops_check_documentation_site",
      "docsops_capture_incident_evidence",
    ]);

    for (const tool of listed.result.tools) {
      assert.ok(tool.description);
      assert.equal(tool.inputSchema.type, "object");
      assert.equal(tool.inputSchema.additionalProperties, false);
    }

    console.log("Smoke test passed: initialize and 6 read-only tools.");
  } finally {
    child.kill();
  }
})().catch((error) => {
  child.kill();
  console.error(error);
  process.exitCode = 1;
});
