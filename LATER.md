# Later

Ideas and gaps found while building, not yet scheduled. One line each.

- Select: `placeholder`, option groups (`<optgroup>` labels are dropped), `defaultValue`, an invalid style.
- Switch: `id`, `className`, and an optional visible label (today `label` is only the accessible name).
- Tip: `delayDuration` and `align` props.
- Toast: an action button ("Undo") on a success toast.
- Menu: `MenuRadioItem` for one-of-several choices (today a check item stands in, announced as a checkbox).
- DatePicker / DateField: min, max and disabled days.
- Tabs: `className` reaches the list, not the root, so the strip cannot be `flex-1` from outside.
- NavItem: its `[&_svg]:size-4` forces any icon to 16px, so a small coloured dot cannot be used as the icon.
- Space Mono has no proper "€" glyph: currency in `font-heading` numbers (Stat) looks like "¢".
- Editor: a `[[Title]]` chip does not redraw when `knownTitles` changes (ChipWidget.eq ignores it).
- Examples in llms-full.txt and `sparse-ui docs <name>`, so AI agents see the same examples as the gallery.
- Port from SparseCoreRunbook: faceted-filter, code-block / code-editor, diff-view, resizable, color-picker, settings-row.
