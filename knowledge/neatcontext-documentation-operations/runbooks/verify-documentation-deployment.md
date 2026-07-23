# Runbook: Verify Documentation Deployment

## Purpose

Determine whether the latest intended documentation is actually available to users.

## Inputs

- intended commit SHA;
- deployment workflow run ID;
- expected page or content change;
- expected public URL.

## Verification steps

1. Inspect the workflow run and its jobs.
2. Confirm:
   - `Build site` succeeded;
   - artifact upload succeeded;
   - `Deploy to GitHub Pages` succeeded.
3. Call `docsops_check_documentation_site`.
4. Open the site in a clean browser session.
5. Check the specific changed page, not only the home page.
6. Verify navigation and links affected by the change.
7. Compare visible content to the approved source change.
8. Record the verification time in UTC.

## Interpretations

### Workflow succeeded and site is current

Deployment is verified.

### Workflow succeeded and site is stale

Possible causes include propagation delay, cached content, custom-domain routing, or
deployment pointing at an unexpected artifact. Do not immediately dispatch another
deployment. Wait briefly, recheck, then escalate if stale state persists.

### Workflow failed but site is reachable

The existing deployment is still serving. Classify as publication delay unless the
pending change is safety-critical.

### Site is unreachable

Check:

- GitHub Pages status;
- HTTP status and redirect target;
- DNS resolution;
- TLS certificate behavior;
- whether other GitHub Pages sites are affected.

Do not claim the deployment workflow caused site unavailability without evidence.

## Completion evidence

Record:

- workflow run URL;
- commit SHA;
- site-check result;
- page verified;
- verifier;
- UTC time;
- final impact classification.
