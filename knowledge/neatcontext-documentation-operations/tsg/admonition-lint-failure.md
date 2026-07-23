# TSG: Admonition Syntax Validation Failed

## Symptom

The CI `Lint admonition syntax` step reports:

```text
Space-separated admonition titles found above. Use bracket syntax,
e.g. :::tip[Title]
```

## Cause

The repository rejects a Docusaurus admonition title written with a space:

```md
:::tip Title
```

The accepted bracket form is:

```md
:::tip[Title]
```

The check applies to:

- `note`
- `tip`
- `info`
- `warning`
- `danger`
- `caution`

## Resolution

1. Open the file and line reported by the CI output.
2. Replace the space-separated title with bracket syntax.
3. Check nearby admonitions for the same pattern.
4. Commit the correction.
5. Allow CI to rerun.

## Incident interpretation

This is a deterministic repository-content error, not a GitHub provider failure, even
if a separate GitHub incident is active at the same time.

Do not bypass this check.
