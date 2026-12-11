import { SITE, absoluteUrl } from "@/lib/seo"
import { themes } from "@/themes/registry"

/** A plain-text summary for AI assistants (https://llmstxt.org). */
export function GET() {
  const body = `# Land

> ${SITE.description}

Land is for developers, designers, writers, students and job seekers who want a personal website without coding.

How it works:

1. Sign up with email or Google.
2. Fill in a form, or import a resume (PDF, Word .docx or text) and review what was found.
3. Pick a theme. A live preview shows the site on desktop and mobile.
4. Publish. The site is public at ${absoluteUrl("/site/your-name")}.

Creating and publishing a portfolio is free. The code is open source, and anyone can self-host Land or contribute a theme.

## Pages

- [Home](${absoluteUrl("/")}): what Land does, with questions and answers
- [Themes](${absoluteUrl("/themes")}): all portfolio themes
- [Create a portfolio](${absoluteUrl("/sign-up")}): free sign-up

## Themes

${themes.map(({ meta }) => `- [${meta.name}](${absoluteUrl(`/themes/${meta.id}`)}): ${meta.description}`).join("\n")}

## Source

- [GitHub](${SITE.github}): code, setup guide and theme contribution guide
`
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
