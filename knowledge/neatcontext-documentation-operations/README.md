# NeatContext Documentation Operations Knowledge

This is a focused operational knowledge folder for the team that validates and
publishes NeatContext documentation.

It intentionally does not contain the complete `neatcontext-doc` source tree. Stable,
operationally relevant facts are curated into small Markdown files. Current state is
retrieved through the read-only GitHub extension.

## Folder map

- `architecture/` — how changes move from pull request to the public site.
- `runbooks/` — normal publishing and incident-response procedures.
- `tsg/` — symptom-specific troubleshooting guides.
- `communications/` — internal and public update templates.
- `postmortems/` — incident-review template.
- `references/` — public sources used to verify this knowledge.

## Evidence hierarchy

Use evidence in this order:

1. direct observation from the public site;
2. current GitHub workflow/job state;
3. official GitHub Status updates;
4. current public workflow definitions;
5. this team's runbooks and policies;
6. hypotheses, clearly labeled.

A provider incident does not automatically prove it caused a particular workflow
failure. A workflow failure does not automatically prove the public site is
unavailable.
