# TSG: Workflow Queued or Not Started

## Symptoms

- A workflow remains queued.
- A push or pull request exists but no run appears.
- A deployment waits without beginning its build job.
- Multiple manual dispatches are visible.

## First checks

1. Check official GitHub Status.
2. Confirm the triggering event:
   - pull request;
   - push to `main`;
   - manual dispatch.
3. List recent workflow runs.
4. Confirm whether the run exists and whether its branch and commit match.
5. Check for an earlier run in the `pages` concurrency group.
6. Check whether the event occurred during a Git Operations, Webhooks, API Requests, or
   Actions incident.

## Interpretation

### Event exists, no run exists

Investigate trigger conditions, delayed event processing, and provider status. Do not
create an empty commit merely to generate another event.

### Run exists and is queued

The run may be waiting for runner capacity, provider recovery, or concurrency. Preserve
one canonical run.

### Deploy job waits after build

Inspect whether the build succeeded and whether another Pages deployment is active.

## Actions to avoid

- repeated manual dispatches;
- repeated close/reopen actions on a pull request;
- changing workflow YAML during an active external incident;
- stating that the site is down without checking it.
