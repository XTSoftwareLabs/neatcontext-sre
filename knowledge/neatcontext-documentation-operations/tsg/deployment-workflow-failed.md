# TSG: Deploy to GitHub Pages Workflow Failed

## First checks

1. Record run ID, commit SHA, event, and timestamps.
2. Identify whether failure occurred in:
   - Build site;
   - Upload Pages artifact;
   - Deploy to GitHub Pages.
3. Inspect all earlier completed steps.
4. Check GitHub Actions and Pages provider status.
5. Check the existing public site.

## Case: Build site failed

No deploy job should run because it depends on the build job. Determine whether the
failure is deterministic or provider-related.

## Case: Artifact upload failed

The site build may be valid, but no deployable Pages artifact was registered by the
run. Preserve logs and do not assume the public site changed.

## Case: Deploy job failed

The artifact may exist while publication did not complete. Follow
`runbooks/handle-partial-pages-deployment.md`.

## Case: Workflow cancelled

Cancellation does not prove every step had no side effect. Inspect job and step
timestamps.

## Actions to avoid

- dispatching multiple deployments;
- modifying the site to "unstick" an external provider failure;
- claiming the existing docs are unavailable without checking;
- announcing publication before the public page is verified.
