# Pair Engineering rules

Select the guidance that fits your project and provide it to your coding assistant as instructions or context.

| File | Purpose |
|---|---|
| [Working philosophy](philosophy.md) | Scope, evidence, decisions, collaboration, and user control |
| [Coding](coding.md) | Focused implementation, project conventions, and maintainable changes |
| [Testing](testing.md) | Behavioral assertions, reproducible tests, and meaningful verification |
| [Documentation](writing-docs.md) | Clear contracts, canonical sources, and guidance that stays current |

## Use

Read the selected files alongside the project's own requirements and conventions. Resolve conflicts
before acting instead of silently choosing whichever instruction is more convenient.

These are opinionated working defaults. Loading and applying them depends on your assistant's host;
the text does not grant permissions, install tools, or enforce runtime restrictions. Record the checks
you actually performed rather than assuming that receiving a rule guarantees compliance.

Each topic has one canonical file. Keep project-specific details in the project rather than adding
private paths, accounts, or tool bindings to this shared library.

## License

The rules are available under the [MIT license](../LICENSE). Preserve its notice when redistributing them.
