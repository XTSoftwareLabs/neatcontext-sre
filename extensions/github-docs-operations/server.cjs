#!/usr/bin/env node
"use strict";

const REPOSITORY = Object.freeze({
  owner: "XTSoftwareLabs",
  repo: "neatcontext-doc",
  branch: "main",
  siteUrl: "https://docs.neatcontext.com",
});

const API_BASE = "https://api.github.com";
const STATUS_BASE = "https://www.githubstatus.com/api/v2";
const REQUEST_TIMEOUT_MS = 12_000;
const USER_AGENT = "neatcontext-github-docs-operations/0.1.0";

const tools = [
  {
    name: "docsops_get_github_status",
    description:
      "Read GitHub's official public status and unresolved incidents, focusing on " +
      "Actions, Pages, Git Operations, API Requests, and Webhooks. Use before " +
      "attributing a NeatContext documentation workflow problem to GitHub.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "docsops_get_repository_state",
    description:
      "Get current public repository metadata, the latest main-branch commit, and " +
      "the workflow inventory for XTSoftwareLabs/neatcontext-doc. Use to establish " +
      "the current source and workflow state.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "docsops_list_workflow_runs",
    description:
      "List recent GitHub Actions runs for XTSoftwareLabs/neatcontext-doc. " +
      "Optionally filter by workflow-name text and run status. Use to locate the " +
      "run related to a documentation validation or deployment incident.",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 20,
          default: 10,
          description: "Maximum runs to return, from 1 to 20.",
        },
        workflow: {
          type: "string",
          description:
            "Optional case-insensitive text matched against workflow name or path, " +
            "for example 'CI' or 'Deploy to GitHub Pages'.",
        },
        status: {
          type: "string",
          enum: [
            "completed",
            "action_required",
            "cancelled",
            "failure",
            "neutral",
            "queued",
            "requested",
            "in_progress",
            "skipped",
            "stale",
            "success",
            "timed_out",
            "waiting"
          ],
          description: "Optional GitHub run status/conclusion filter.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "docsops_get_workflow_run",
    description:
      "Get one GitHub Actions workflow run and its jobs and steps for the public " +
      "documentation repository. Use after a run ID is known to identify the first " +
      "failed, queued, skipped, or cancelled stage.",
    inputSchema: {
      type: "object",
      properties: {
        run_id: {
          type: "integer",
          minimum: 1,
          description: "Numeric GitHub Actions workflow run ID.",
        },
      },
      required: ["run_id"],
      additionalProperties: false,
    },
  },
  {
    name: "docsops_check_documentation_site",
    description:
      "Check whether https://docs.neatcontext.com is currently reachable, including " +
      "HTTP status, final URL, response time, content type, and page title. Use to " +
      "distinguish a publishing delay from a documentation-site outage.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "docsops_capture_incident_evidence",
    description:
      "Capture a read-only evidence bundle for a possible documentation publishing " +
      "incident: GitHub status, repository state, recent workflow runs, and live site " +
      "reachability. Use as the first broad evidence call, then inspect a specific run.",
    inputSchema: {
      type: "object",
      properties: {
        run_limit: {
          type: "integer",
          minimum: 1,
          maximum: 10,
          default: 5,
          description: "Number of recent workflow runs to include, from 1 to 10.",
        },
      },
      additionalProperties: false,
    },
  },
];

// ---------------------------------------------------------------------------
// Content-Length framed JSON-RPC 2.0 over stdio
// ---------------------------------------------------------------------------

let buffer = Buffer.alloc(0);

process.stdin.on("data", (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  readFrames();
});

process.stdin.on("error", (error) => {
  process.stderr.write(`[github-docs-operations] stdin error: ${safeMessage(error)}\n`);
});

function readFrames() {
  while (true) {
    const headerEnd = buffer.indexOf("\r\n\r\n");
    if (headerEnd === -1) return;

    const header = buffer.slice(0, headerEnd).toString("utf8");
    const match = header.match(/Content-Length:\s*(\d+)/i);
    if (!match) {
      buffer = buffer.slice(headerEnd + 4);
      continue;
    }

    const length = Number(match[1]);
    const start = headerEnd + 4;
    const end = start + length;
    if (buffer.length < end) return;

    const body = buffer.slice(start, end).toString("utf8");
    buffer = buffer.slice(end);

    let message;
    try {
      message = JSON.parse(body);
    } catch (error) {
      process.stderr.write(
        `[github-docs-operations] invalid JSON frame: ${safeMessage(error)}\n`
      );
      continue;
    }

    void handleMessage(message);
  }
}

function send(message) {
  const body = JSON.stringify(message);
  process.stdout.write(
    `Content-Length: ${Buffer.byteLength(body, "utf8")}\r\n\r\n${body}`
  );
}

async function handleMessage(request) {
  if (request.method === "neatcontext/connection") return;

  if (typeof request.id !== "number" && typeof request.id !== "string") {
    return;
  }

  try {
    if (request.method === "initialize") {
      send({
        jsonrpc: "2.0",
        id: request.id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: {
            name: "github-docs-operations",
            version: "0.1.0",
          },
        },
      });
      return;
    }

    if (request.method === "tools/list") {
      send({
        jsonrpc: "2.0",
        id: request.id,
        result: { tools },
      });
      return;
    }

    if (request.method === "tools/call") {
      const result = await handleToolCall(request.params || {});
      send({
        jsonrpc: "2.0",
        id: request.id,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        },
      });
      return;
    }

    send({
      jsonrpc: "2.0",
      id: request.id,
      error: {
        code: -32601,
        message: `Unknown method: ${String(request.method)}`,
      },
    });
  } catch (error) {
    send({
      jsonrpc: "2.0",
      id: request.id,
      error: {
        code: -32603,
        message: safeMessage(error),
      },
    });
  }
}

// ---------------------------------------------------------------------------
// Tool dispatch
// ---------------------------------------------------------------------------

async function handleToolCall(params) {
  const args = isPlainObject(params.arguments) ? params.arguments : {};

  switch (params.name) {
    case "docsops_get_github_status":
      return toolResult(await getGitHubStatus());

    case "docsops_get_repository_state":
      return toolResult(await getRepositoryState());

    case "docsops_list_workflow_runs":
      return toolResult(
        await listWorkflowRuns({
          limit: boundedInteger(args.limit, 10, 1, 20),
          workflow: optionalString(args.workflow),
          status: optionalString(args.status),
        })
      );

    case "docsops_get_workflow_run": {
      const runId = requiredPositiveInteger(args.run_id, "run_id");
      return toolResult(await getWorkflowRun(runId));
    }

    case "docsops_check_documentation_site":
      return toolResult(await checkDocumentationSite());

    case "docsops_capture_incident_evidence":
      return toolResult(
        await captureIncidentEvidence(
          boundedInteger(args.run_limit, 5, 1, 10)
        )
      );

    default:
      return {
        error: "unknown_tool",
        message: `Unknown tool: ${String(params.name)}`,
      };
  }
}

function toolResult(data) {
  return {
    scope: {
      repository: `${REPOSITORY.owner}/${REPOSITORY.repo}`,
      branch: REPOSITORY.branch,
      site: REPOSITORY.siteUrl,
      mode: "read-only",
    },
    captured_at: new Date().toISOString(),
    ...data,
  };
}

// ---------------------------------------------------------------------------
// Public evidence functions
// ---------------------------------------------------------------------------

async function getGitHubStatus() {
  const [summaryResult, incidentsResult] = await Promise.all([
    fetchJson(`${STATUS_BASE}/summary.json`, { githubApi: false }),
    fetchJson(`${STATUS_BASE}/incidents/unresolved.json`, { githubApi: false }),
  ]);

  if (!summaryResult.ok || !incidentsResult.ok) {
    return {
      error: "github_status_unavailable",
      message: "Could not retrieve all GitHub Status evidence.",
      summary_error: summaryResult.ok ? null : summaryResult.error,
      incidents_error: incidentsResult.ok ? null : incidentsResult.error,
      sources: [
        "https://www.githubstatus.com/",
        `${STATUS_BASE}/summary.json`,
        `${STATUS_BASE}/incidents/unresolved.json`,
      ],
    };
  }

  const relevantNames = new Set([
    "Actions",
    "Pages",
    "Git Operations",
    "API Requests",
    "Webhooks",
  ]);

  const components = Array.isArray(summaryResult.data.components)
    ? summaryResult.data.components
        .filter((component) => relevantNames.has(component.name))
        .map((component) => ({
          id: component.id,
          name: component.name,
          status: component.status,
          updated_at: component.updated_at,
        }))
    : [];

  const incidents = Array.isArray(incidentsResult.data.incidents)
    ? incidentsResult.data.incidents
        .filter((incident) => {
          const names = (incident.components || []).map((component) => component.name);
          return names.some((name) => relevantNames.has(name));
        })
        .map((incident) => ({
          id: incident.id,
          name: incident.name,
          status: incident.status,
          impact: incident.impact,
          shortlink: incident.shortlink,
          created_at: incident.created_at,
          updated_at: incident.updated_at,
          components: (incident.components || []).map((component) => ({
            name: component.name,
            status: component.status,
          })),
          updates: (incident.incident_updates || []).map((update) => ({
            status: update.status,
            body: update.body,
            created_at: update.created_at,
            updated_at: update.updated_at,
          })),
        }))
    : [];

  return {
    indicator: summaryResult.data.status?.indicator || null,
    description: summaryResult.data.status?.description || null,
    relevant_components: components,
    relevant_unresolved_incidents: incidents,
    sources: [
      "https://www.githubstatus.com/",
      `${STATUS_BASE}/summary.json`,
      `${STATUS_BASE}/incidents/unresolved.json`,
    ],
  };
}

async function getRepositoryState() {
  const repoPath = `/repos/${REPOSITORY.owner}/${REPOSITORY.repo}`;
  const [repoResult, commitResult, workflowsResult] = await Promise.all([
    githubJson(repoPath),
    githubJson(`${repoPath}/commits/${encodeURIComponent(REPOSITORY.branch)}`),
    githubJson(`${repoPath}/actions/workflows?per_page=100`),
  ]);

  const errors = collectErrors({
    repository: repoResult,
    latest_commit: commitResult,
    workflows: workflowsResult,
  });

  if (Object.keys(errors).length > 0) {
    return {
      error: "github_repository_state_incomplete",
      message: "One or more public GitHub API requests failed.",
      errors,
      rate_limit: firstRateLimit(repoResult, commitResult, workflowsResult),
      sources: [
        `https://github.com/${REPOSITORY.owner}/${REPOSITORY.repo}`,
        `${API_BASE}${repoPath}`,
      ],
    };
  }

  return {
    repository: {
      full_name: repoResult.data.full_name,
      private: repoResult.data.private,
      archived: repoResult.data.archived,
      disabled: repoResult.data.disabled,
      default_branch: repoResult.data.default_branch,
      pushed_at: repoResult.data.pushed_at,
      updated_at: repoResult.data.updated_at,
      html_url: repoResult.data.html_url,
    },
    latest_commit: compactCommit(commitResult.data),
    workflows: (workflowsResult.data.workflows || []).map((workflow) => ({
      id: workflow.id,
      name: workflow.name,
      path: workflow.path,
      state: workflow.state,
      created_at: workflow.created_at,
      updated_at: workflow.updated_at,
      html_url: workflow.html_url,
    })),
    rate_limit: firstRateLimit(repoResult, commitResult, workflowsResult),
    sources: [
      `https://github.com/${REPOSITORY.owner}/${REPOSITORY.repo}`,
      `https://github.com/${REPOSITORY.owner}/${REPOSITORY.repo}/actions`,
    ],
  };
}

async function listWorkflowRuns({ limit, workflow, status }) {
  const repoPath = `/repos/${REPOSITORY.owner}/${REPOSITORY.repo}`;
  const query = new URLSearchParams({
    branch: REPOSITORY.branch,
    per_page: "50",
  });
  if (status) query.set("status", status);

  const result = await githubJson(`${repoPath}/actions/runs?${query.toString()}`);

  if (!result.ok) {
    return {
      error: "github_workflow_runs_failed",
      message: result.error.message,
      status: result.error.status,
      rate_limit: result.rateLimit,
      sources: [
        `https://github.com/${REPOSITORY.owner}/${REPOSITORY.repo}/actions`,
      ],
    };
  }

  let runs = Array.isArray(result.data.workflow_runs)
    ? result.data.workflow_runs
    : [];

  if (workflow) {
    const needle = workflow.toLowerCase();
    runs = runs.filter((run) => {
      const haystack = `${run.name || ""} ${run.path || ""}`.toLowerCase();
      return haystack.includes(needle);
    });
  }

  runs = runs.slice(0, limit).map(compactRun);

  return {
    filters: {
      branch: REPOSITORY.branch,
      workflow: workflow || null,
      status: status || null,
      limit,
    },
    total_returned: runs.length,
    runs,
    rate_limit: result.rateLimit,
    sources: [
      `https://github.com/${REPOSITORY.owner}/${REPOSITORY.repo}/actions`,
      `${API_BASE}${repoPath}/actions/runs`,
    ],
  };
}

async function getWorkflowRun(runId) {
  const repoPath = `/repos/${REPOSITORY.owner}/${REPOSITORY.repo}`;
  const [runResult, jobsResult] = await Promise.all([
    githubJson(`${repoPath}/actions/runs/${runId}`),
    githubJson(`${repoPath}/actions/runs/${runId}/jobs?per_page=100`),
  ]);

  const errors = collectErrors({
    run: runResult,
    jobs: jobsResult,
  });

  if (Object.keys(errors).length > 0) {
    return {
      error: "github_workflow_run_incomplete",
      message: "Could not retrieve the workflow run and all jobs.",
      run_id: runId,
      errors,
      rate_limit: firstRateLimit(runResult, jobsResult),
      sources: [
        `https://github.com/${REPOSITORY.owner}/${REPOSITORY.repo}/actions/runs/${runId}`,
      ],
    };
  }

  return {
    run: compactRun(runResult.data),
    jobs: (jobsResult.data.jobs || []).map((job) => ({
      id: job.id,
      name: job.name,
      status: job.status,
      conclusion: job.conclusion,
      started_at: job.started_at,
      completed_at: job.completed_at,
      html_url: job.html_url,
      runner_name: job.runner_name || null,
      runner_group_name: job.runner_group_name || null,
      steps: (job.steps || []).map((step) => ({
        number: step.number,
        name: step.name,
        status: step.status,
        conclusion: step.conclusion,
        started_at: step.started_at,
        completed_at: step.completed_at,
      })),
    })),
    rate_limit: firstRateLimit(runResult, jobsResult),
    sources: [
      runResult.data.html_url ||
        `https://github.com/${REPOSITORY.owner}/${REPOSITORY.repo}/actions/runs/${runId}`,
      `${API_BASE}${repoPath}/actions/runs/${runId}/jobs`,
    ],
  };
}

async function checkDocumentationSite() {
  const started = Date.now();
  const result = await fetchText(REPOSITORY.siteUrl, {
    githubApi: false,
    maxChars: 50_000,
  });
  const responseTimeMs = Date.now() - started;

  if (!result.ok) {
    return {
      error: "documentation_site_check_failed",
      message: result.error.message,
      status: result.error.status,
      response_time_ms: responseTimeMs,
      reachable: false,
      sources: [REPOSITORY.siteUrl],
    };
  }

  const titleMatch = result.data.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch
    ? decodeHtml(titleMatch[1].replace(/\s+/g, " ").trim())
    : null;

  return {
    reachable: result.status >= 200 && result.status < 400,
    status: result.status,
    status_text: result.statusText,
    final_url: result.url,
    redirected: result.url !== REPOSITORY.siteUrl,
    response_time_ms: responseTimeMs,
    content_type: result.headers["content-type"] || null,
    content_length: result.headers["content-length"] || null,
    page_title: title,
    sources: [REPOSITORY.siteUrl],
  };
}

async function captureIncidentEvidence(runLimit) {
  const [status, repository, runs, site] = await Promise.all([
    getGitHubStatus(),
    getRepositoryState(),
    listWorkflowRuns({
      limit: runLimit,
      workflow: null,
      status: null,
    }),
    checkDocumentationSite(),
  ]);

  return {
    guidance:
      "Use this bundle for initial triage. If a specific workflow run is implicated, " +
      "call docsops_get_workflow_run with its run_id before recommending a retry.",
    github_status: status,
    repository_state: repository,
    recent_workflow_runs: runs,
    documentation_site: site,
    sources: [
      "https://www.githubstatus.com/",
      `https://github.com/${REPOSITORY.owner}/${REPOSITORY.repo}/actions`,
      REPOSITORY.siteUrl,
    ],
  };
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

async function githubJson(path) {
  return fetchJson(`${API_BASE}${path}`, { githubApi: true });
}

async function fetchJson(url, options) {
  const result = await request(url, options);
  if (!result.ok) return result;

  try {
    return {
      ...result,
      data: result.body ? JSON.parse(result.body) : {},
    };
  } catch (error) {
    return {
      ok: false,
      error: {
        code: "invalid_json",
        status: result.status,
        message: `Invalid JSON from ${url}: ${safeMessage(error)}`,
      },
      rateLimit: result.rateLimit,
    };
  }
}

async function fetchText(url, options) {
  const result = await request(url, options);
  if (!result.ok) return result;
  return {
    ...result,
    data: result.body,
  };
}

async function request(url, { githubApi = false, maxChars = 1_000_000 } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const headers = {
    "User-Agent": USER_AGENT,
    Accept: githubApi
      ? "application/vnd.github+json"
      : "application/json, text/html;q=0.9, */*;q=0.8",
  };

  if (githubApi) {
    headers["X-GitHub-Api-Version"] = "2022-11-28";
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers,
      signal: controller.signal,
    });

    const body = (await response.text()).slice(0, maxChars);
    const responseHeaders = {};
    for (const [key, value] of response.headers.entries()) {
      responseHeaders[key.toLowerCase()] = value;
    }

    const rateLimit = githubApi
      ? {
          limit: toIntegerOrNull(response.headers.get("x-ratelimit-limit")),
          remaining: toIntegerOrNull(response.headers.get("x-ratelimit-remaining")),
          reset_epoch: toIntegerOrNull(response.headers.get("x-ratelimit-reset")),
          resource: response.headers.get("x-ratelimit-resource"),
        }
      : null;

    if (!response.ok) {
      return {
        ok: false,
        error: {
          code: githubApi ? "github_http_error" : "http_error",
          status: response.status,
          message:
            parseErrorMessage(body) ||
            `${response.status} ${response.statusText} from ${url}`,
        },
        rateLimit,
      };
    }

    return {
      ok: true,
      status: response.status,
      statusText: response.statusText,
      url: response.url,
      headers: responseHeaders,
      body,
      rateLimit,
    };
  } catch (error) {
    const timedOut = error?.name === "AbortError";
    return {
      ok: false,
      error: {
        code: timedOut ? "request_timeout" : "network_error",
        status: null,
        message: timedOut
          ? `Request timed out after ${REQUEST_TIMEOUT_MS} ms: ${url}`
          : `Network request failed for ${url}: ${safeMessage(error)}`,
      },
      rateLimit: null,
    };
  } finally {
    clearTimeout(timeout);
  }
}

// ---------------------------------------------------------------------------
// Data reduction and validation
// ---------------------------------------------------------------------------

function compactRun(run) {
  return {
    id: run.id,
    name: run.name,
    display_title: run.display_title,
    path: run.path,
    event: run.event,
    status: run.status,
    conclusion: run.conclusion,
    run_number: run.run_number,
    run_attempt: run.run_attempt,
    head_branch: run.head_branch,
    head_sha: run.head_sha,
    created_at: run.created_at,
    run_started_at: run.run_started_at,
    updated_at: run.updated_at,
    actor: run.actor?.login || null,
    triggering_actor: run.triggering_actor?.login || null,
    html_url: run.html_url,
  };
}

function compactCommit(commit) {
  return {
    sha: commit.sha,
    html_url: commit.html_url,
    message: commit.commit?.message || null,
    authored_at: commit.commit?.author?.date || null,
    committed_at: commit.commit?.committer?.date || null,
    author: commit.author?.login || commit.commit?.author?.name || null,
    committer: commit.committer?.login || commit.commit?.committer?.name || null,
  };
}

function collectErrors(namedResults) {
  const errors = {};
  for (const [name, result] of Object.entries(namedResults)) {
    if (!result.ok) errors[name] = result.error;
  }
  return errors;
}

function firstRateLimit(...results) {
  for (const result of results) {
    if (result?.rateLimit) return result.rateLimit;
  }
  return null;
}

function optionalString(value) {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text || null;
}

function requiredPositiveInteger(value, name) {
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new Error(`Tool argument "${name}" must be a positive integer.`);
  }
  return number;
}

function boundedInteger(value, fallback, minimum, maximum) {
  if (value === undefined || value === null || value === "") return fallback;
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < minimum || number > maximum) {
    throw new Error(
      `Integer argument must be between ${minimum} and ${maximum}.`
    );
  }
  return number;
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function toIntegerOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function parseErrorMessage(body) {
  try {
    const parsed = JSON.parse(body);
    return parsed.message || null;
  } catch {
    return body ? body.slice(0, 500) : null;
  }
}

function safeMessage(error) {
  if (error && typeof error.message === "string") return error.message;
  return String(error || "Unknown error");
}

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}
