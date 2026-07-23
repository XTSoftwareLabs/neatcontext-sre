# Runbook: Publish NeatContext Documentation

## Goal

Safely validate and publish a documentation change to `docs.neatcontext.com`.

## Preconditions

- The change is reviewed.
- The target is the `main` branch.
- Required CI checks are passing.
- GitHub does not report a relevant unresolved incident, or the team has explicitly
  accepted the risk.
- No unresolved content-integrity incident is active.

## Pull-request validation

1. Confirm the pull request targets `main`.
2. Confirm the `CI` workflow started.
3. Review the `build` job.
4. If admonition syntax fails, follow `tsg/admonition-lint-failure.md`.
5. If the production build fails, follow `tsg/ci-workflow-failed.md`.
6. Do not merge solely to work around an Actions delay.

## Publication

1. Merge or push the approved change to `main`.
2. Record the commit SHA.
3. Confirm the `Deploy to GitHub Pages` workflow started.
4. Confirm the `Build site` job completes.
5. Confirm the Pages artifact upload completes.
6. Confirm `Deploy to GitHub Pages` completes.
7. Open `https://docs.neatcontext.com` from a clean browser session.
8. Verify:
   - site is reachable;
   - intended page is present;
   - links used by the change work;
   - no obvious missing styling or navigation;
   - the content matches the approved change.
9. Record the verification time in UTC.

## Success criteria

Publication is complete only after the public site has been checked. A green workflow
without a site check is deployment completion, not end-to-end verification.

## Stop conditions

Stop and investigate when:

- GitHub reports relevant degradation;
- a run remains queued beyond the normal baseline;
- the build, artifact upload, or deploy step fails;
- the workflow completes but the site is stale;
- the site becomes unavailable;
- unintended content is visible.
