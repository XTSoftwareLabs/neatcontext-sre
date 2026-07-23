# Runbook: Handle a Partial GitHub Pages Deployment

## Definition

A partial deployment is a run in which one or more publication stages completed but
end-to-end public verification did not.

Examples:

- the site build succeeded but artifact upload failed;
- the Pages artifact uploaded but the deploy job did not start;
- the deploy job completed but the site still shows old content;
- the site changed but contains missing or unintended content.

## Immediate actions

1. Do not create repeated manual dispatches.
2. Record the run ID, commit SHA, jobs, steps, and timestamps.
3. Confirm whether another deployment owns the `pages` concurrency group.
4. Check the currently served site independently.
5. Determine whether the issue is:
   - publication delay;
   - stale content;
   - site outage;
   - content-integrity problem.

## Decision rules

### Build failed before artifact upload

No new Pages artifact was produced by that run. Fix or retry the build only after
identifying whether the failure is deterministic or provider-related.

### Artifact uploaded, deploy not started

Wait for the concurrency and provider state to become clear. Do not rebuild solely to
produce another identical artifact.

### Deploy failed

Inspect the deploy job. Preserve the existing site if it remains healthy. Retry only
after GitHub recovery or after a repository-specific cause is corrected.

### Deploy completed, site stale

Allow for a short propagation interval, then verify the intended page again. Do not
assume another deployment is the first remedy.

### Site contains incorrect content

Treat as a content-integrity incident. Escalate to NeatContext Engineering and prepare
a corrective deployment from a reviewed commit.

## Resolution criteria

- one intended commit is identified;
- no duplicate deployment remains ambiguous;
- workflow state is known;
- public site is reachable;
- intended content is verified;
- communication matches the actual impact.
