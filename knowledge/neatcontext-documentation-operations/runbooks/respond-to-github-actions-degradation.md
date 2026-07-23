# Runbook: Respond to GitHub Actions Degradation

## Trigger

Use this runbook when:

- GitHub officially reports an incident affecting Actions, Pages, Git Operations,
  API Requests, or Webhooks; or
- documentation CI/deployment is unexpectedly queued, missing, delayed, or failing.

## Objective

Determine the actual effect on NeatContext documentation without guessing GitHub's
internal cause or creating duplicate workflow activity.

## Initial evidence

1. Call `docsops_get_github_status`.
2. Call `docsops_capture_incident_evidence`.
3. Record:
   - GitHub incident ID and latest update;
   - affected GitHub components;
   - relevant workflow run IDs;
   - run status and conclusion;
   - job and step state when available;
   - current `main` commit;
   - public-site reachability.

## Determine the operational case

### No affected workflow

Classify as no demonstrated NeatContext impact. Continue monitoring only when a
time-sensitive change is pending.

### Pull-request CI queued or delayed

Classify as validation delay.

- Preserve the existing run.
- Do not create empty commits to force another run.
- Do not merge by bypassing validation.
- Wait for recovery or evidence that the block is repository-specific.

### Deployment queued before build starts

Classify as publication delay if a new change is waiting.

- Do not create repeated manual dispatches.
- Confirm whether the concurrency group is waiting on an earlier deployment.
- Keep the existing public site under observation.

### Build failed

Inspect the first failed step.

- A deterministic lint or build error remains a repository problem even during a
  provider incident.
- A runner, action-download, or GitHub API error may align with provider degradation.
- Do not rewrite documentation or workflow configuration until the failure boundary is
  known.

### Build succeeded but deploy is waiting or failed

Follow `handle-partial-pages-deployment.md`.

### Existing site is unreachable

Classify separately as site unavailable. Check GitHub Pages status and follow
`verify-documentation-deployment.md`.

## Safe action during confirmed provider degradation

The default safe action is:

- preserve one canonical run;
- avoid duplicate dispatches;
- record the commit and workflow state;
- wait for a meaningful provider update;
- verify the existing site independently;
- retry only after the previous run's state is understood.

## Resolution

After GitHub reports recovery:

1. Recheck the existing run before creating a new one.
2. If it resumed, allow it to complete.
3. If it failed, inspect jobs and steps.
4. Retry only the smallest safe scope available.
5. Verify the public site.
6. publish a resolution update only after verification.
