# Contributing to Land

Thanks for helping out! The most useful contribution is a **new theme**, but bug fixes and improvements are welcome too. For anything big, please open an issue first so we can talk it through.

## Setup

Follow [Running locally](README.md#running-locally) in the README. Then run these checks before opening a pull request:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Building a theme

### How themes work

Every site stores its content as a `PortfolioData` object (defined in [`lib/schema.ts`](lib/schema.ts)) and the id of a theme. To render a site, Land looks up the theme in [`themes/registry.ts`](themes/registry.ts) and renders its component with the data:

```tsx
<Theme.Component data={portfolioData} />
```

The **same component** renders the live preview in the editor and the published site. So what you see in the preview is exactly what visitors get.

### The data you get

```ts
data.profile    // { name, headline, bio, avatar, location, email }
data.links      // [{ label, url }]
data.experience // [{ role, company, location, start, end, description }]
data.projects   // [{ name, description, url, image, tags[] }]
data.education  // [{ school, degree, start, end }]
data.skills     // string[]
```

All fields are strings (or arrays) and **any of them may be empty**. `profile.avatar` and `projects[].image` are either a full `https://` URL or an image uploaded to Land, like `/api/uploads/<id>`. Both work as an `<img src>`. `start` and `end` are free text ("2021", "Jan 2021"…). An empty `end` means "present".

### Portfolio or brand?

Themes present a person by default. If yours is a landing page for a company or product, add `kind: "brand"` to its `meta` (see `themes/billboard`, `themes/selvedge`, `themes/grand` and `themes/dahlia`). The data has the same shape, but Land then changes the editor's labels, the sample content and the search metadata, and these fields mean something else:

| Field | In a brand theme |
|---|---|
| `profile.name`, `headline`, `avatar`, `bio` | Brand name, tagline, logo, about |
| `links` | The first one is the main button, the rest are normal links |
| `projects` | Products and services |
| `skills` | Highlights, like "Free delivery" |
| `experience` | Milestones: `role` is the title, `company` an optional partner |
| `education` | Recognition: `degree` is the award, `school` who gave it |

People can switch between the two kinds at any time, so a brand theme must still make sense with a person's content.

### Step by step

1. **Create a folder** `themes/<your-theme-id>/` with an `index.tsx`. Use lowercase letters and dashes for the id.
2. **Export `meta`** (a `ThemeMeta`) and a **default component** that takes `ThemeProps`. Copy `themes/minimal/index.tsx` as a starting point.
3. **Register it** in `themes/registry.ts` with one import and one line in the `themes` array. Don't reorder existing themes: new sites start on the first theme of the kind the user picks (portfolio or brand).
4. **Preview it** at http://localhost:3000/themes/your-theme-id. It uses `themes/sample-data.ts`. If the default content doesn't suit your theme, add your own there and pass it as `sample` in the registry (see `selvedge`).
5. **Test it with real use:** sign in, create a site, switch to your theme in the editor's **Design** tab, and try the desktop and mobile previews.

### Rules for themes

So themes work everywhere (server, editor preview, gallery thumbnails):

- **No data fetching and no server-only code.** Everything comes from `data`.
- **No hooks or browser APIs by default.** If you really need interactivity, put it in a small child component with `"use client"`.
- **Style with Tailwind classes** and use fixed colors (`bg-white`, `text-stone-900`, `bg-[#0b0f0c]`). Don't use the app's tokens like `bg-background` or `text-primary`: those belong to Land's UI and can change.
- **Set your own background** on the root element, usually with `min-h-screen`.
- **Fonts:** load them with `next/font/google` inside your theme file and apply the font's `variable` class on your root element (see `themes/editorial`). Pass `preload: false`: every theme is loaded with the app, so preloaded fonts slow down sites that don't use them.
- **Animation:** keep it in a CSS module next to your theme (see `themes/horizon`). Animate `transform` and `opacity`, turn everything off under `prefers-reduced-motion`, and give endless animations `animation-play-state: var(--loop, running)` so thumbnails can pause them. To turn a large drawing, animate the `<svg>` element, not a group inside it.
- **Generated artwork:** use `seeded()` instead of `Math.random()` and `round()` for coordinates, so the server and the browser draw the same picture. Prefix SVG ids with your theme's id.
- **Images:** use a plain `<img>`, because users paste URLs from any domain. Add `/* eslint-disable @next/next/no-img-element */` at the top of the file.
- **Links:** external links should use `target="_blank" rel="noreferrer"`.
- **Use the helpers** in `themes/utils.ts`: `visible(data)` drops blank list items, `formatRange(start, end)` formats dates, `initials(name)` and `prettyUrl(url)` do what they say. `seeded(seed)` and `round(value)` are for generated artwork.

### Theme checklist

Before opening a pull request, check that your theme:

- [ ] Looks good with the full sample data **and** with only a name filled in (no empty headings, no broken layout)
- [ ] Is responsive: check the mobile preview in the editor (390px wide)
- [ ] Hides every section that has no content
- [ ] Handles long text (a long name, a 2000-character bio) without overflowing
- [ ] Has readable contrast
- [ ] Keeps line breaks in `bio` and descriptions (`whitespace-pre-line`)
- [ ] Passes `npm run lint`, `npx tsc --noEmit` and `npm run build`

In your pull request, include a screenshot of the desktop and mobile layouts.

## Improving the resume parser

Resume import is rule-based (no AI): [`lib/resume/parse.ts`](lib/resume/parse.ts) is a pure function that turns lines of text into `PortfolioData` by finding section headings, date ranges, emails and links. If a resume imports badly, the fix is usually a new heading name in `SECTION_HEADINGS`, a date format, or a job title word. Keep it pure (no network, no file access) and describe the resume layout you fixed in your pull request. Never commit real people's resumes.

## Changing the data model

Adding a field to `PortfolioData` affects every theme and every saved site, so please open an issue first. If it's agreed:

1. Add the field to the Zod schema in `lib/schema.ts` and to `emptyPortfolio`.
2. Make sure `normalizePortfolio` fills it in for existing sites.
3. Add it to the editor in `components/editor/content-form.tsx` and to `themes/sample-data.ts`.
4. Existing themes can ignore new fields. Adding them is a nice follow-up.
