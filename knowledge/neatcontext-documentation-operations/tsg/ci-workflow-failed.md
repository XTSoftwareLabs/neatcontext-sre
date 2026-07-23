# TSG: CI Workflow Failed

## Scope

Applies to the public `CI` workflow and its `build` job.

## First checks

1. Record run ID, commit SHA, event, branch, and timestamps.
2. Identify the first failed step:
   - Checkout
   - Set up Node.js
   - Install dependencies
   - Lint admonition syntax
   - Build site
3. Check GitHub Status.
4. Compare with another run if the same failure is widespread.
5. Decide whether the failure is deterministic or infrastructure-related.

## Failure interpretation

### Checkout or action setup failure

May involve GitHub access, action download, runner, or provider degradation.

### `npm ci` failure

May involve lockfile inconsistency, npm registry/network access, Node compatibility,
or transient runner network failure. GitHub Actions degradation alone does not prove
which one.

### Admonition lint failure

This is a content-format error. Follow `admonition-lint-failure.md`.

### Docusaurus build failure

Inspect the exact error. Common categories include:

- broken links;
- invalid MDX;
- TypeScript/configuration failure;
- dependency failure;
- resource exhaustion.

## Safe retry rule

Retry only when:

- the failure appears transient;
- the same source commit is still intended;
- no repository change is required;
- GitHub has recovered or the relevant service is healthy;
- a retry will not create a publication side effect.

CI itself has no publication side effect, but repeated runs still add noise and can
hide the canonical evidence.

## Merge rule

Do not merge a change whose required validation has not passed solely to work around
a provider incident.
