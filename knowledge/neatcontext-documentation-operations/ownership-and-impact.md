# Ownership and Impact Classification

## Owned surfaces

- Documentation pull-request validation
- Documentation production build
- GitHub Pages deployment workflow
- Published documentation verification
- Documentation-incident communication

## Dependency surfaces

- GitHub Git operations
- GitHub Actions
- GitHub-hosted runners
- GitHub Pages
- GitHub API
- DNS and custom-domain delivery
- npm package installation during builds

## Impact levels

### 0 — No demonstrated impact

A public provider incident exists, but no NeatContext documentation workflow, change,
or site symptom is affected.

### 1 — Validation delay

A pull request cannot complete CI validation. The public site is unchanged.

### 2 — Publication delay

A merged or approved documentation change cannot be deployed. The existing public site
remains reachable.

### 3 — Stale documentation

A time-sensitive change is not published and users may see outdated instructions.
The site remains reachable.

### 4 — Documentation unavailable

The public documentation site cannot be reached or returns an error.

### 5 — Content-integrity problem

The site is reachable but has missing, mixed, broken, or unintended content after a
partial or incorrect deployment.

## Communication threshold

- Levels 0–1 normally require internal tracking only.
- Levels 2–3 may require a public note when a promised or safety-relevant change is
  delayed.
- Levels 4–5 require prompt public communication and engineering escalation.

## Important distinction

The NeatContext desktop application can remain operational while documentation
publication is delayed or the documentation site is unavailable. Do not describe a
documentation incident as a product-wide outage without independent evidence.
