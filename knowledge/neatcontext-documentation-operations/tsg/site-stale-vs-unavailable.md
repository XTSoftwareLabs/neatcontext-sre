# TSG: Documentation Site Is Stale or Unavailable

## Definitions

**Stale:** The site responds but does not contain the intended latest documentation.  
**Unavailable:** The site cannot be reached or returns a service error.  
**Incorrect:** The site responds with unintended, incomplete, or mixed content.

## Checks

1. Call `docsops_check_documentation_site`.
2. Open the expected page from a clean browser session.
3. Check the latest deployment run.
4. Compare the deployed run's commit SHA with the intended commit.
5. Check GitHub Pages status.
6. Check whether the custom domain redirects unexpectedly.
7. Verify more than one page before classifying a full-site outage.

## Stale site

- Confirm the deployment completed.
- Allow a short propagation interval.
- Recheck the exact page.
- Avoid triggering another deployment until the first run is understood.

## Unavailable site

- Record HTTP or network symptoms.
- Check Pages provider status.
- Separate DNS/TLS symptoms from workflow symptoms.
- Escalate promptly.

## Incorrect site content

- Treat as content integrity.
- Identify the deployed commit.
- Prepare a reviewed corrective commit or rollback strategy.
- Communicate what users should avoid relying on.

## Wording

Use:

> New documentation publishing is delayed; the existing site remains available.

or:

> The documentation site is currently unavailable.

Do not use "the docs are down" when only publication is blocked.
