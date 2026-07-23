# Public Repository and Workflow Facts

**Repository:** `XTSoftwareLabs/neatcontext-doc`  
**Default branch:** `main`  
**Public site:** `https://docs.neatcontext.com`  
**Verified:** 2026-07-24

These are curated operational facts from public repository files. Current run state
must be obtained through the GitHub extension.

## Project

- Package name: `neatcontext-doc`
- Project is marked private in `package.json`, meaning it is not intended to be
  published as an npm package. This does not mean the GitHub repository is private.
- Node engine requirement: Node.js 20 or later.
- Docusaurus version: 3.10.1.
- Production build script: `docusaurus build`.
- GitHub workflows use Node.js 22 and `npm ci`.

## CI workflow

**File:** `.github/workflows/ci.yml`  
**Workflow name:** `CI`  
**Job name:** `build`

Triggers:

- pull requests targeting `main`;
- pushes to `main`.

Steps:

1. Checkout using `actions/checkout@v4`
2. Set up Node.js 22 using `actions/setup-node@v4`
3. Install dependencies with `npm ci`
4. Lint admonition syntax
5. Build the site with `npm run build`

The admonition check rejects space-separated Docusaurus admonition titles such as:

```text
:::tip Title
```

and requires bracket syntax:

```text
:::tip[Title]
```

## Deployment workflow

**File:** `.github/workflows/deploy.yml`  
**Workflow name:** `Deploy to GitHub Pages`

Triggers:

- push to `main`;
- manual `workflow_dispatch`.

Concurrency:

- group: `pages`;
- `cancel-in-progress: false`.

Jobs:

### Build site

1. Checkout
2. Set up Node.js 22
3. Install dependencies with `npm ci`
4. Build with `npm run build`
5. Upload the `build` directory using `actions/upload-pages-artifact@v3`

### Deploy to GitHub Pages

- Depends on `Build site`
- Uses the `github-pages` environment
- Deploys with `actions/deploy-pages@v4`

## Site configuration

- Canonical URL: `https://docs.neatcontext.com`
- Base URL: `/`
- Documentation is served at the site root.
- Broken links are configured to fail the Docusaurus build.
- Broken Markdown links are configured as warnings.
- Search is built locally; there is no external Algolia dependency.
- The site is configured in light mode.

## Sources of truth

- Repository root:
  `https://github.com/XTSoftwareLabs/neatcontext-doc`
- CI workflow:
  `https://github.com/XTSoftwareLabs/neatcontext-doc/blob/main/.github/workflows/ci.yml`
- Deployment workflow:
  `https://github.com/XTSoftwareLabs/neatcontext-doc/blob/main/.github/workflows/deploy.yml`
- Package configuration:
  `https://github.com/XTSoftwareLabs/neatcontext-doc/blob/main/package.json`
- Docusaurus configuration:
  `https://github.com/XTSoftwareLabs/neatcontext-doc/blob/main/docusaurus.config.ts`

If these files change, update this document and its verification date.
