---
id: neatcontext-documentation-operations
name: "NeatContext Documentation Operations"
type: team
policy_version: 1
policy_owner: "NeatContext Engineering"
scope:
  teams:
    - "NeatContext Documentation Operations"
  environments:
    - "production"
safety_constraints:
  - id: safety-1
    statement: "Do not bypass required documentation validation solely because GitHub Actions is degraded"
    applies_when: {}
    severity: advisory
  - id: safety-2
    statement: "Do not repeatedly dispatch, rerun, or create duplicate workflows during a confirmed provider incident"
    applies_when: {}
    severity: advisory
  - id: safety-3
    statement: "Do not create empty commits or modify documentation only to trigger another workflow"
    applies_when: {}
    severity: advisory
  - id: safety-4
    statement: "Do not change workflow configuration or dependencies during an external incident without evidence that they caused the failure"
    applies_when: {}
    severity: advisory
  - id: safety-5
    statement: "Do not rerun a deployment until the previous run's build, artifact upload, and deployment state are known"
    applies_when: {}
    severity: advisory
  - id: safety-6
    statement: "Do not describe a publishing delay as a documentation-site outage without checking the live site"
    applies_when: {}
    severity: advisory
  - id: safety-7
    statement: "Do not attribute a workflow failure to GitHub unless the official incident, affected component, timing, and observed failure support that conclusion"
    applies_when: {}
    severity: advisory
  - id: safety-8
    statement: "Do not publish unreviewed documentation through an undocumented manual path"
    applies_when: {}
    severity: advisory
  - id: safety-9
    statement: "Do not expose GitHub tokens, credentials, cookies, or private operational details"
    applies_when: {}
    severity: advisory
  - id: safety-10
    statement: "Do not claim access to GitHub's private systems or internal root cause"
    applies_when: {}
    severity: advisory
  - id: safety-11
    statement: "Do not perform repository write actions during incident analysis without explicit human approval"
    applies_when: {}
    severity: advisory
read_capabilities:
  - id: pagerduty-incident-evidence
    source: pagerduty
    methods:
      - "neatcontext_pagerduty_get_incident"
      - "neatcontext_pagerduty_get_related_incidents"
      - "neatcontext_pagerduty_get_past_incidents"
default_sources:
  - "pagerduty"
---

# NeatContext Documentation Operations

## Purpose

Owns the validation and publication process for NeatContext documentation, including pull-request checks, Docusaurus production builds, GitHub Pages deployments, verification of docs.neatcontext.com, and communication about documentation publishing incidents.

## Scope and ownership

- Owner: NeatContext Engineering
- Environments: production

## First checks during an incident

1. Check GitHub's official status for Actions, Pages, Git Operations, API Requests, and Webhooks
2. Capture the current repository, workflow, provider-status, and documentation-site evidence using the GitHub Docs Operations extension
3. Identify whether the affected operation is pull-request validation or publication to GitHub Pages
4. Check the relevant workflow run and identify the first queued, failed, skipped, or cancelled job and step
5. Confirm the affected workflow run uses the intended branch and commit
6. Check whether another GitHub Pages deployment is already running or waiting in the pages concurrency group
7. Verify whether https://docs.neatcontext.com is currently reachable
8. Determine whether the incident blocks new publishing, causes stale documentation, or affects the already published site
9. Review the matching runbook or troubleshooting guide before recommending a retry

## Safety constraints

- Do not bypass required documentation validation solely because GitHub Actions is degraded
- Do not repeatedly dispatch, rerun, or create duplicate workflows during a confirmed provider incident
- Do not create empty commits or modify documentation only to trigger another workflow
- Do not change workflow configuration or dependencies during an external incident without evidence that they caused the failure
- Do not rerun a deployment until the previous run's build, artifact upload, and deployment state are known
- Do not describe a publishing delay as a documentation-site outage without checking the live site
- Do not attribute a workflow failure to GitHub unless the official incident, affected component, timing, and observed failure support that conclusion
- Do not publish unreviewed documentation through an undocumented manual path
- Do not expose GitHub tokens, credentials, cookies, or private operational details
- Do not claim access to GitHub's private systems or internal root cause
- Do not perform repository write actions during incident analysis without explicit human approval

## Live incident evidence

- When PagerDuty tools are available, call `neatcontext_pagerduty_get_incident` for the current incident before drawing conclusions.
- Call `neatcontext_pagerduty_get_related_incidents` when correlation with related incidents may help.
- Call `neatcontext_pagerduty_get_past_incidents` when investigating a possible recurrence.
