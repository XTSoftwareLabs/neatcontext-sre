# GitHub Docs Operations Extension

A fixed-scope, read-only NeatContext extension for the public
`XTSoftwareLabs/neatcontext-doc` repository.

## Tools

- `docsops_get_github_status`
- `docsops_get_repository_state`
- `docsops_list_workflow_runs`
- `docsops_get_workflow_run`
- `docsops_check_documentation_site`
- `docsops_capture_incident_evidence`

## Security properties

- No write tools.
- No arbitrary owner, repository, host, or URL parameters.
- No credential required.
- No token stored in the extension.
- Responses include source URLs.
- Network requests use timeouts.
- Output is reduced to operationally relevant fields.

The extension is restricted by manifest to the
`neatcontext-documentation-operations` profile.

## Optional local token

For local development, the process may inherit a `GITHUB_TOKEN` environment variable.
This increases GitHub API allowance but does not change the fixed repository scope.

Never add a token to:

- `neatcontext-extension.json`;
- the profile;
- tool arguments;
- this folder;
- a committed environment file.

## Test

```bash
node smoke-test.cjs
```

This validates the MCP handshake and tool inventory without network access.
