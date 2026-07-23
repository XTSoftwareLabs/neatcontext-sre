# Documentation Incident Communication Templates

## Internal — validation delay

> GitHub Actions is currently delaying validation for a NeatContext documentation
> change. The public documentation site is still reachable and unchanged. We are
> preserving the current workflow run and will reassess after the next provider update.

## Internal — publication delay

> Publication of commit `<SHA>` to NeatContext documentation is delayed. The build /
> artifact upload / Pages deployment is currently `<state>`. The existing site is
> `<reachable/unreachable>` and the current impact is classified as `<level>`.

## Public — publication delay

> Publishing of new NeatContext documentation is delayed by a GitHub service incident.
> The currently published documentation remains available. We will verify the pending
> change after the provider recovers.

Use only when GitHub's public incident and NeatContext's workflow timing support the
attribution.

## Public — site unavailable

> NeatContext documentation is currently unavailable. We are checking GitHub Pages and
> the custom-domain delivery path. The NeatContext desktop application is not currently
> known to be affected.

Use the final sentence only after checking for separate product impact.

## Resolution

> Documentation publishing has recovered. The deployment for commit `<SHA>` completed,
> and the affected public pages were verified at `<UTC time>`.

## Public showcase disclosure

> This analysis combines GitHub's public incident information, live public repository
> state, and the public NeatContext Documentation Operations context pack. It does not
> use private GitHub information and is not affiliated with GitHub.
