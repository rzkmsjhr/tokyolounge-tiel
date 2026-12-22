# Design Standard

The design rules for every site built from this starter. The tokens are defined in `src/styles/global.css` (`@theme`), and the components that apply them live in `src/components/`. If this document and the code disagree, fix one of them so they match again.

---

## 0. Direction: Tokyo Lounge

Playful Japanese poster-pop for an all you can eat sushi & grill restaurant in Tiel. Audience: families, groups of friends, and companies.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

- **Motif: the round.** Guests order in rounds ("rondjes"), so the circle carries the design: maki as the letter O, plates as prices, a maki per guest, round gallery photos, scalloped section edges. Panels stay square.
- **Color:** red and nori come from the logo, blossom from the cherry tree in the restaurant, tamago (egg yellow) is the accent for booking and "open now".
- **Type:** Dela Gothic One is a Japanese poster face that also has the kanji. Zen Kaku Gothic New is its plain partner for text.
- **Motion:** the hero letters and its sushi move once on arrival. The strip of dish names glides by on its own, slowly and without end. Everything else follows the scrollbar. All motion is off with reduced motion.
- **Finish in view:** every scroll effect ends while its element is still fully visible, then rests. Time it to the `contain` range with `--in-view` or `--covered`, which leave out the header and the phone's action bar. A menu panel that sticks follows its `data-dwell` spacer (`--scene`) instead.
- **One effect per section:** headings rise word by word, menu names letter by letter. Skewers turn, price plates roll in, the restaurant photo opens from a circle while petals fall, the ribbon and bow are tied on the gift card, gallery photos pan into place, seats fill up, sushi drops into the takeaway box, opening hours slide in and "Gesloten" stamps down, and sushi rolls into the O's of the closing words. Give a new section its own effect that shows what it is about, not a general fade.
- **Durations:** write `var(--by-scroll)` as the duration of a scroll animation, never `auto`. With `auto` the CSS minifier breaks the effect, in production only.
- **Food scenes:** each dish photo has one appetite moment, driven by the scroll: sauce pours over the dragon roll, chopsticks lift the salmon nigiri, tobiko rains on the rolls, steam rises from the wok. The purpose is appetite, so the photos get the richest movement and buttons get none. On large screens a menu panel waits half a screen until its scene is done.
- **Ending:** the footer answers the hero, with the same red and one huge word whose O's are sushi ("Tot zo!"). The words come from the CMS and always fill the container width, so keep them short and with an O. It holds the booking buttons, so the section above it does not repeat them.
- **Voice:** Dutch, short, cheerful, and "u" like the restaurant's own site, never "je". Only facts from the restaurant. No em dashes.
- **Photos:** real dishes and the real room, in `src/assets/images/`. The dish photos are small originals, so show them at 480 CSS px or less.

---

## 1. Principles

1. **Tokens only.** Every color and font comes from a token. The default Tailwind palette is switched off, so `bg-slate-900` or `text-indigo-600` generate no CSS.
2. **Compose, don't restyle.** Sections are assembled from atoms and molecules. If a section needs a button or heading style that doesn't exist yet, add a variant to the atom. Don't hand-write the classes in the section.
3. **Semantics before looks.** Heading level (`as`) and visual size (`size`) are separate props. Pick the level from the document outline and the size from the design.
4. **Concrete over generic.** Real copy, real contrast, deliberate whitespace. No lorem ipsum or placeholder buzzwords in shipped content.

---

## 2. Tokens

### Color

| Scale | Utility prefix | Default | Use for |
|---|---|---|---|
| Neutral | `neutral-50` to `neutral-950` | Rice to nori | Text, surfaces, borders, dark panels |
| Brand | `brand-50` to `brand-950` | Logo red (`500`) | Red surfaces (`600`), the closed label |
| Blossom | `blossom-100` to `blossom-500` | Cherry tree pink | Second surface color (`300`), and today in the opening hours |
| Tamago | `tamago-200` to `tamago-500` | Egg yellow | The accent (`400`): booking, the price sticker, open now. Also one menu panel. Keep other large areas free of it, so it does not compete with the booking button |
| Salmon, wasabi | `salmon-200` to `500`, `wasabi-300` to `500` | Food colors | Only inside `SushiArt` and `FoodScene` |
| Success | `success-*` | Tailwind emerald | Status dots, positive states |
| Warning | `warning-*` | Tailwind amber | Warnings, "action needed" notices |
| Danger | `danger-*` | Tailwind rose | Errors, destructive states |
| Base | `white`, `black` | | Pure surfaces |

`transparent` and `current` always work.

**Roles.** Use these shades by default so pages stay consistent:

| Role | Rice, blossom, tamago | Red (`brand-600`), nori (`neutral-950`) |
|---|---|---|
| Heading text | `neutral-950` | `neutral-50` |
| Body text | `neutral-950`, `neutral-700` on rice | `neutral-50`, `neutral-300` on nori |
| Lines | `neutral-950`, 2px | `neutral-50`, 2px |

**Re-theming a client project.** Replace the `--color-brand-*` values in `global.css` with the client's brand scale (generate 50–950 from the main brand color). Change `--color-neutral-*` only if the brand calls for a warmer or cooler grey. Components need no edits.

**Contrast.** Body text has to reach WCAG AA (4.5:1). Measured: `neutral-50` on `brand-600` is 5.06, `neutral-950` on `blossom-300` 11.23, `neutral-950` on `tamago-400` 12.66. Yellow, pink, or black **text** on red stays below 4.5, so use `neutral-50` there.

### Typography

| Token | Value | Use |
|---|---|---|
| `font-display` | Dela Gothic One → Arial Black | Headings, prices, day names. One weight, so never add `font-bold` |
| `font-sans` | Zen Kaku Gothic New (500, 700, 900) → system UI | Everything else (set on `<body>`) |
| `font-mono` | System mono | The AI bar and code |

Fonts load from Google Fonts in `src/layouts/Layout.astro`. To change a font, update both the `<link>` there and the token.

### Type scale

The `Heading` atom (`src/components/atoms/Heading.astro`) provides these sizes:

| `size` | Classes | Typical use |
|---|---|---|
| `display` | `font-display uppercase text-[min(14.2vw,9.75rem)]` | Hero H1, the big number |
| `2xl` | `font-display uppercase text-[clamp(2.75rem,10.5vw,8rem)]` | One-word panel titles. Set a smaller size for long Dutch words |
| `xl` | `font-display text-[clamp(2rem,5.2vw,4rem)]` | Section H2 (default) |
| `lg` | `font-display text-2xl sm:text-3xl` | Compact H2 |
| `md` | `text-xl font-black` | Small H3 |
| `sm` | `text-lg font-bold leading-snug` | Card H3 |
| `xs` | `text-base font-bold` | Smallest H3 |

The `Text` atom provides body sizes: `lead` (`text-lg`, the intro under a section heading), `body` (`text-base`), `sm` (cards), and `xs` (meta). Its tones are `muted` (default, `neutral-700`), `default`, `subtle`, `inverse`, `inverse-muted`, and `inherit`.

### Spacing, layout, shape

| Thing | Standard |
|---|---|
| Page width | `Container`: `max-w-7xl` (page) · `max-w-5xl` (wide) · `max-w-3xl` (prose) |
| Gutters | `px-4 sm:px-6 lg:px-8`, from `Container` only |
| Section rhythm | `Section`: `none` · `py-16` (md) · `py-20 lg:py-28` (lg, default) · `py-24 lg:py-36` (xl) |
| Section header → content | `mb-14` |
| Grid gaps | `gap-8` for card grids, `gap-6` for dense grids |
| Radius | `rounded-full` for buttons, plates, and round photos. Panels, dialogs, and other photos are square |
| Shadow | None. Color blocks separate, not elevation |
| Section edge | A color change, or `scallop` on `Section` |

### Breakpoints

These are Tailwind's defaults: `sm` 640px · `md` 768px · `lg` 1024px · `xl` 1280px. Design mobile-first. Grids collapse to one column below `md` (or `sm` for stats).

---

## 3. Component architecture (atomic design)

```
src/components/
├── atoms/        Single-purpose primitives. No data fetching, no other components except atoms.
├── molecules/    Small combinations of atoms with one job (a card, a section header, a CTA pair).
├── organisms/    Site chrome built from molecules and atoms (Header, Footer, AiAssistantBar).
├── sections/     Page-level CMS blocks rendered by SectionRenderer. Built from all of the above.
└── SectionRenderer.astro   Maps Keystatic block discriminants to sections.
```

**Import direction.** A level may only import from levels below it:
`atoms ← molecules ← organisms / sections ← layouts / pages`. An atom never imports a molecule, and a molecule never imports a section.

**What goes where:**

| If it… | It is a… |
|---|---|
| Renders one HTML element with variants (button, heading, badge, dot) | Atom |
| Groups 2+ atoms into a reusable unit with its own props (card, stat, section header) | Molecule |
| Is site chrome that appears on every page or fetches site-wide data | Organism |
| Is a Keystatic block a page is built from | Section |

### Inventory

| Atom | Purpose |
|---|---|
| `Button` | CTA link, or a real `<button>` without `href` (`type="submit"` in a form). Variants: `primary`, `secondary`, `inverse`, `inverse-muted`, `brand`, `accent` (booking only), `link`. Sizes: `sm`, `md`, `lg`. `block` gives full width. |
| `Heading` | `as` (any element, default `h2`) × `size` (see type scale) × `tone` (`default`, `inverse`, `inherit`). |
| `Text` | Body copy. `as` (any element, default `p`) × `size` × `tone`. |
| `Eyebrow` | Uppercase kicker above a heading. Always a `<p>`. |
| `Badge` | `tag`, `label`, `status` (with dot), `brand`. |
| `StatusDot` | Decorative status dot (`success`, `warning`, `danger`), optional ring. |
| `LogoMark` | The Tokyo Lounge logo as inline SVG, traced from a small file. Dark surfaces only. |
| `Field` | Form field (`input`, `textarea`, `select`) with label, hint, and error text. The error shows after the visitor leaves the field or tries to send. |
| `Photo` | Responsive photo from `src/assets/images`, by the path the CMS stores. `priority` for the one above the fold. |
| `RiseText` | Text that rises from behind its own line while scrolling into view, `by="word"` (default) or `by="letter"` for one short word. Goes inside a `Heading`. |
| `SushiArt` | The food drawings (`maki-zalm`, `california`, `nigiri`, `yakitori`…). Always decorative. |
| `Scallop` | Half circles hanging from a section's bottom edge. |
| `Container` | Width plus gutters. |
| `Section` | Section shell: tone (`default`, `inverse`, `brand`, `blossom`, `tamago`), spacing, `scallop`, container. |
| `Prose` | Typography for CMS-generated HTML (blog post bodies), built on `@tailwindcss/typography`. `size` (`lg`, `base`) × `tone` (`default`, `inverse`). Its colors come from the `prose-tokens` utility in `global.css`, so re-theming the tokens re-themes posts. Adjust the look with `prose-*:` modifiers in the atom, not custom CSS. |

| Molecule | Purpose |
|---|---|
| `SectionHeader` | Eyebrow, heading, and description. Renders nothing when all are empty. |
| `CtaGroup` | Primary and secondary buttons. `tone="dark"` switches to the inverse variants. |
| `Card` | Panel. `outline`, `muted`, `inverse` × padding × radius, plus `interactive` hover. |
| `StatItem` | Big value, label, and detail. |
| `LabeledValue` | Small uppercase label above a value ("Scope", "Key Outcome"). |
| `Brand` | Logo plus the name for screen readers. |
| `OpeningStatus` | "Vandaag open van 16:30 tot 22:00", worked out in the browser in Dutch time. |
| `FoodScene` | A round dish photo with its scroll scene. The scene belongs to the file name (`dragon-roll.jpg`, `nigiri.jpg`, `uramaki.jpg`, `wok.jpg`), because it is drawn to fit that photo. Any other photo only zooms in. To replace one of these photos, upload it under a new name, or redraw the scene. Cutouts are in `src/assets/scenes/`. |
| `PostCard` | Blog teaser, the whole card is one link. `featured` for the wide version, `as` for the heading level. |
| `PostMeta` | Date · reading time · author line. |

Organisms: `Header`, `Footer` (closing words, logo, page links, contact), `BookingActions` (the two main buttons, links from the CMS), `ReservationDialog` (Hisight calendar. Hisight can't preselect the number of guests, so a link with `data-party` shows which number to choose), `MobileActionBar`, `AiAssistantBar`, `SeoHead`, `Analytics`, and `BlogIndex` (category filters, featured post, and post grid for `/blog/` and its category pages).

### Typography: `Heading`, `Text`, `Eyebrow`

There's no single MUI-style `Typography` component on purpose. Picking `Heading` says "this is a heading", and its level is always explicit. Both atoms are polymorphic, so look and element are independent:

| You want | Write |
|---|---|
| An H2 that looks smaller | `<Heading as="h2" size="lg">` |
| H2 styling on something that isn't a heading (a metric, a price) | `<Heading as="span" size="xl">` or `as="p"` |
| Body styling on another element | `<Text as="li">`, `<Text as="time" datetime="…">`, `<Text as="a" href="…">`, `<Text as="label" for="…">` |
| The styling on an element you render yourself | `class={headingVariants({ size: 'xl' })}` or `textVariants(…)`, both exported from the atoms |

`as` accepts any HTML element, and the element's own attributes are typed and passed through (`href` on `as="time"` is a type error).

### Variants (`cva`) and class merging (`cn`)

Variants are defined with [`cva`](https://cva.style) and classes are joined with `cn()`, both from `src/lib/cn.ts`:

```astro
---
import { cn, cva, type VariantProps } from '../../lib/cn';

export const badgeVariants = cva('inline-flex items-center', {
  variants: { variant: { tag: '…', brand: '…' } },
  defaultVariants: { variant: 'tag' },
});

interface Props extends VariantProps<typeof badgeVariants> { class?: string }
const { variant, class: className } = Astro.props;
---
<span class={cn(badgeVariants({ variant }), className)}><slot /></span>
```

- One `cva()` per component, exported as `<name>Variants`, so the variant names double as the prop types. Use `compoundVariants` when a class depends on two props (a hover style only on interactive cards, a ring color per tone).
- Astro hoists `export` statements out of the frontmatter. Anything an exported `cva()` refers to must be exported too, or the build fails with "x is not defined".
- `cn()` runs [tailwind-merge](https://github.com/dcastil/tailwind-merge), so of two conflicting utilities the later one wins: `cn('px-6 bg-neutral-900', 'px-4')` gives `bg-neutral-900 px-4`.

### Class overrides

Atoms and molecules accept a `class` prop, merged last with `cn()`, so a conflicting class in it wins over the variant. Still use it for **layout only**: margin, width, grid placement, order, and responsive size bumps such as `sm:text-xl`. If you find yourself overriding a background, padding, or radius, add a variant or prop instead.

---

## 4. Heading rules (SEO and accessibility)

1. **Exactly one `<h1>` per page.** On CMS pages it comes from the first hero section. Pages without a hero need their own H1.
2. **No skipped levels.** H1 → H2 (section) → H3 (card). Never jump to H4.
3. **Chrome is not content.** Header, footer, newsletter, and widget titles are **not** headings. Use `<p>` (for example `Eyebrow` or a styled `<p>`) so they stay out of the outline. The footer column titles follow this rule.
4. **Kickers, taglines, and badges are never headings.** Use `Eyebrow` or `Badge`.
5. **Don't repeat the H1 as an H2** directly below it. Use `Text size="lead"` for an intro under the H1.
6. **Metric values** (`99.8%`) are `<p>`, not headings.

---

## 5. Accessibility

- Decorative elements (status dots, check marks, avatar initials) are `aria-hidden="true"`.
- Landmarks: `<header>`, `<nav aria-label="…">`, `<main>`, `<footer>`. Each `<nav>` gets a distinct label.
- Testimonials use `<figure>` / `<blockquote>` / `<figcaption>`. Key and value lists use `<dl>`.
- Interactive elements are real `<a href>` or `<button>`. Never a clickable `<div>`.
- Every color pair meets WCAG AA. Check new tokens before shipping.
- Focus styles are never removed. If a component needs a custom focus style, change the `:focus-visible` rule in `global.css`: a dark outline with a light ring, visible on every surface color.

---

## 6. Do and don't

| Do | Don't |
|---|---|
| `<Button href="/contact">Book a call</Button>` | `<a class="px-6 py-3.5 bg-neutral-900 …">` in a section |
| `<Heading as="h2" size="lg">` for a smaller H2 | `<h3>` because "it looks the right size" |
| `text-brand-600` | `text-indigo-600` (generates nothing) |
| Add a `Card` variant when a new panel style recurs | Copy-paste a card's classes into a third section |
| `<p class="…">Newsletter</p>` in the footer | `<h3>Newsletter</h3>` in the footer |
| Real client copy in `src/content/pages/*.json` | Lorem ipsum or buzzword filler |

---

## 7. Class names in production

Production builds rename Tailwind classes to short names (`md:grid-cols-3` → a random 4-character name like `k3vz`) with [`tailwindcss-obfuscator`](https://github.com/josedacosta/tailwindcss-obfuscator), run on the finished HTML and CSS by `src/integrations/obfuscate-classes.ts`. Its options (`prefix`, `randomLength`, `content`, `exclude`) are set in `astro.config.mjs`. Classes matching `exclude` (`prose*`, `not-prose`, `note-content`, `cky-*`) keep their names. Pages render first, so `cn()` always merges real class names. Dev keeps the real names, and so do staging builds with the Copilot on. What this means for your code:

- Don't target Tailwind classes from CSS files or `querySelector`. Use an `id`, a `data-*` attribute, or a semantic class that Tailwind doesn't style.
- Classes that appear in a script (e.g. `el.classList.add('hidden')`) are detected and kept automatically.
- To debug a renamed class, look it up in `dist/class-map.json`, or build with `OBFUSCATE_CLASSES=false`.

---

## 8. Checklist for a new section

1. `npm run make:section <name>` (the template already uses `Section`, `SectionHeader`, `Card`, `Heading`, and `Text`).
2. Register it in `keystatic.config.ts`, `SectionRenderer.astro`, and `src/lib/ai/prompt.ts` (see `AGENTS.md`).
3. Use only token colors and existing atom and molecule variants, or add a variant there first.
4. Use H2 for the section title and H3 for item titles. No H1 unless it's a hero.
5. `npm run build`, then check the page at 375px, 768px, and 1280px widths.
