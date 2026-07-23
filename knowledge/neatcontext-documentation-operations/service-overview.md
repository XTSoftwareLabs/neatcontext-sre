# Documentation Publishing Service Overview

## User-facing service

The public documentation is available at:

- `https://docs.neatcontext.com`

It is a documentation-only Docusaurus site served at the custom-domain root.

## Source and deployment

- Public repository: `XTSoftwareLabs/neatcontext-doc`
- Default branch: `main`
- Static site framework: Docusaurus
- Deployment target: GitHub Pages
- Production build command: `npm run build`

## Operational responsibilities

NeatContext Documentation Operations is responsible for:

- reviewing documentation changes;
- ensuring CI validation passes;
- maintaining the documentation build and deployment workflow;
- verifying the deployed site after publication;
- distinguishing a publishing delay from a site outage;
- communicating confirmed documentation impact.

## Not owned by this team

- GitHub's internal Actions or Pages infrastructure;
- the NeatContext desktop application's binary release process;
- desktop code signing or notarization;
- unrelated NeatContext websites or payment infrastructure.

## Availability boundary

The workflow that publishes new content and the already deployed static site are
different operational states.

Possible combinations include:

| Workflow state | Site state | Interpretation |
|---|---|---|
| Failing | Reachable and current | Publishing pipeline problem |
| Failing | Reachable but stale | Publication delay |
| Healthy | Unreachable | Pages, DNS, or site-delivery problem |
| Failing | Unreachable | Multiple affected layers; investigate separately |

Never infer one column from the other.
