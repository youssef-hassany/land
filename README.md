<p align="center">
  <img src="public/land-wordmark-light.png" alt="Land" width="280" />
</p>

<p align="center">
  <strong>Your portfolio, live in minutes.</strong><br />
  Fill in your details, pick a theme, publish. Free and open source.
</p>

---

Land is a portfolio and landing page builder. You sign in, fill in a form (profile, links, experience, projects, education, skills), see a live preview while you type, and publish your site at `/site/your-name`.

There's no magic under the hood: **your data is stored once, and a theme renders it.** That makes it easy to add new themes, and that's where we'd love your help.

## Features

- Email/password and Google sign-in
- A dashboard with all your sites
- A side-by-side editor with a live desktop and mobile preview
- Themes you can switch anytime without losing content: portfolios for people, and landing pages for brands
- Import from a resume (PDF or Word): a rule-based parser fills in the form, you review before anything changes
- Photo and project image uploads, resized in the browser and stored in Cloudflare R2 (or in MongoDB if you don't set up R2)
- Published sites at `/site/<slug>`, cached and refreshed instantly when you save
- Every published site gets its own share image, search metadata and sitemap entry

## Tech stack

| | |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Cache Components) |
| UI | [shadcn/ui](https://ui.shadcn.com) on [Base UI](https://base-ui.com), Tailwind CSS v4 |
| Auth | [Better Auth](https://www.better-auth.com) |
| Database | MongoDB with [Mongoose](https://mongoosejs.com) |
| Validation | [Zod](https://zod.dev) |

## Running locally

You need Node.js 20+ and a MongoDB database (a free [Atlas](https://www.mongodb.com/atlas) cluster or a local `mongod`).

```bash
git clone https://github.com/youssef-hassany/land.git
cd land
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | What it is |
|---|---|
| `MONGODB_CONNECTION_STRING` | Your MongoDB connection string |
| `MONGODB_DB` | Database name (default `land`) |
| `BETTER_AUTH_SECRET` | A random secret: `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | The app's URL, e.g. `http://localhost:3000` |
| `GOOGLE_AUTH_CLIENT_ID`, `GOOGLE_AUTH_CLIENT_SECRET` | Optional. Without them, the Google button is hidden. |
| `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL` | Optional. A Cloudflare R2 bucket for images. Without them, images are stored in MongoDB. |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | Optional. Codes from Google Search Console and Bing Webmaster Tools. |

For Google sign-in, create an OAuth client in the [Google Cloud console](https://console.cloud.google.com/apis/credentials) and add this **authorized redirect URI**:

```
http://localhost:3000/api/auth/callback/google
```

(In production, use your domain instead of `localhost:3000`.)

**Building a theme?** You don't need to sign in. Open http://localhost:3000/themes to see every theme with sample data. A database is only needed for sign-in, the dashboard and published sites.

## Deploying

Set the same variables on your host, with two differences:

- `BETTER_AUTH_URL` must be your public URL (e.g. `https://example.com`) **when you build**, not only when the app runs. Canonical links, the sitemap and share images are built from it.
- Use a new `BETTER_AUTH_SECRET`, and add `https://your-domain/api/auth/callback/google` as a redirect URI in the Google console.

After the first deploy, submit `https://your-domain/sitemap.xml` in [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters).

## Project structure

```
app/
  page.tsx                 Landing page
  (auth)/                  Sign in / sign up
  dashboard/               Your sites, new site, editor
  site/[slug]/             Published sites
  themes/                  Theme gallery and full-page previews
components/
  editor/                  Editor form, theme picker, live preview
  ui/                      shadcn/ui components
lib/
  schema.ts                The portfolio data shape (Zod). The contract for themes.
  sites.ts                 Reading sites from the database
  actions/sites.ts         Create, save, publish, delete (server actions)
  uploads.ts, r2.ts        Image storage: Cloudflare R2, or MongoDB GridFS without it
  resume/                  Resume import: text extraction (extract.ts) and the parser (parse.ts)
  seo.ts, og.tsx           Search metadata and share images
  auth.ts, session.ts      Better Auth setup and helpers
themes/
  registry.ts              The list of all themes
  types.ts                 ThemeProps and ThemeMeta
  sample-data.ts           Demo content
  utils.ts                 Shared helpers for themes
  minimal/ editorial/ terminal/ horizon/ meridian/ long-play/   Portfolio themes
  billboard/ selvedge/ grand/ dahlia/                           Brand themes
```

## Contributing a theme

A theme is **one React component** that receives the user's data and returns a page. No data fetching, no state, no backend.

```tsx
// themes/my-theme/index.tsx
import type { ThemeMeta, ThemeProps } from "../types"
import { visible } from "../utils"

export const meta: ThemeMeta = {
  id: "my-theme",
  name: "My Theme",
  description: "One sentence about the look.",
  author: "your-github-handle",
  swatch: ["#ffffff", "#111111", "#16a34a"], // background, text, accent
}

export default function MyTheme({ data }: ThemeProps) {
  const { links, projects } = visible(data) // skips blank entries
  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <h1>{data.profile.name}</h1>
      {/* ... */}
    </div>
  )
}
```

Then register it in `themes/registry.ts`:

```ts
import MyTheme, { meta as myThemeMeta } from "./my-theme"

export const themes: Theme[] = [
  // ...
  { meta: myThemeMeta, Component: MyTheme },
]
```

Your theme now shows up in the editor's theme picker and at `/themes/my-theme`.

See **[CONTRIBUTING.md](CONTRIBUTING.md)** for the full guide and the theme checklist.

## License

[MIT](LICENSE). The fonts in `assets/fonts` are under the SIL Open Font License (see the `OFL-*.txt` files there).
