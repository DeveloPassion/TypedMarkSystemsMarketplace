# Origin of copied code

The look of this site comes from the website of DeveloPassion, a public
repository under the MIT license: `DeveloPassion/website@21ed6e1`
(https://github.com/DeveloPassion/website/tree/21ed6e1).

| File here | Source | What changed |
| --- | --- | --- |
| `src/styles/tokens.css`, `src/styles/themes/aurora.css` | the same paths | A token for the code font is added. The theme Signal is left out. |
| `src/styles/base.css`, `src/styles/fonts.css`, `src/styles/themes/bar.ts` | the same paths | Nothing |
| `src/styles/components.css` | the same path | The parts that this site does not use are left out: portrait, band, doors, services, tiles, command palette. |
| `src/styles/design.spec.ts` | the same path | One theme |
| `src/lib/theme.ts`, `src/scripts/controls.ts` | the same paths | One theme, no analytics, no palette. The copy buttons are new. |
| `src/layouts/Base.astro` | `src/layouts/Base.astro`, `src/components/Header.astro` | One language, other links |

The mark, the favicon and the cover image are made for this site.

The font is Noto Sans, from `@fontsource-variable/noto-sans` (SIL Open Font
License 1.1).
