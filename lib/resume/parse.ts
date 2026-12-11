import {
  emptyPortfolio,
  portfolioSchema,
  type PortfolioData,
  type PortfolioEducation,
  type PortfolioExperience,
  type PortfolioLink,
  type PortfolioProject,
} from "@/lib/schema"

/**
 * Rule-based resume parser: turns resume text lines into PortfolioData.
 * No AI, no network: it looks for section headings ("Experience",
 * "Education"...), date ranges, emails and links.
 *
 * It works best on conventional single-column resumes. Results are always
 * shown to the user for review before they replace anything.
 * Contributions that make it smarter are welcome. Keep it pure (no I/O).
 */

type Section = "header" | "summary" | "experience" | "projects" | "education" | "skills" | "other"

const SECTION_HEADINGS: Record<Exclude<Section, "header">, string[]> = {
  summary: ["summary", "professional summary", "profile", "professional profile", "about", "about me", "objective", "career objective", "personal statement", "overview"],
  experience: ["experience", "work experience", "professional experience", "relevant experience", "employment", "employment history", "work history", "career history", "career", "internships", "experience & internships"],
  projects: ["projects", "personal projects", "selected projects", "side projects", "key projects", "academic projects", "portfolio", "open source"],
  education: ["education", "academic background", "education & training", "education and training", "academics", "qualifications"],
  skills: ["skills", "technical skills", "core skills", "key skills", "skills & tools", "skills and tools", "technologies", "tech stack", "tools", "competencies", "core competencies", "expertise", "skills & interests"],
  other: ["certifications", "certificates", "licenses", "languages", "awards", "honors", "honours", "achievements", "interests", "hobbies", "references", "volunteer", "volunteering", "volunteer experience", "publications", "courses", "activities", "leadership", "extracurricular activities", "training"],
}

const MONTH = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?"
const DATE = `(?:${MONTH}\\s*\\d{4}|\\d{1,2}[/.-]\\d{4}|\\d{4})`
const PRESENT = "(?:present|current|now|today|ongoing)"
const RANGE_RE = new RegExp(`(${DATE})\\s*(?:-|–|—|to|until|till)\\s*(${DATE}|${PRESENT})`, "i")
const SINGLE_DATE_RE = new RegExp(`(?:^|[\\s(,|])(${MONTH}\\s*\\d{4}|\\d{4})\\s*\\)?$`, "i")

const EMAIL_RE = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/
const URL_RE = /\b((?:https?:\/\/)?(?:www\.)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s,;|)]*)?)/gi
const PHONE_RE = /\+?\d[\d\s().-]{7,}\d/
const BULLET_RE = /^\s*(?:[•●▪◦‣∙·*–—-]|\d+[.)])\s+/

const SCHOOL_RE = /\b(university|college|institute|school|academy|bootcamp|polytechnic|faculty|universit[éày])\b/i
const DEGREE_RE = /\b(bachelor|master|phd|ph\.d|doctor|diploma|degree|associate|certificate|b\.?\s?sc|m\.?\s?sc|b\.?\s?a\b|m\.?\s?a\b|b\.?\s?s\b|m\.?\s?s\b|b\.?\s?eng|m\.?\s?eng|mba|bba|high school)/i
const LOCATION_RE = /^(remote|hybrid|on-?site|[A-Z][\p{L}.'-]+(?: [A-Z][\p{L}.'-]+)*,\s*[A-Z][\p{L}.'-]+(?: [A-Z][\p{L}.'-]+)*)$/u

export type ParsedResume = {
  data: PortfolioData
  /** Short notes for the user about what couldn't be found. */
  warnings: string[]
}

export function parseResume(rawLines: string[], embeddedLinks: string[] = []): ParsedResume {
  const lines = rawLines.map(clean).filter(Boolean)
  const sections = splitSections(lines)
  const all = lines.join("\n")

  const data: PortfolioData = structuredClone(emptyPortfolio)

  // Contact details can be anywhere, usually at the top.
  data.profile.email = all.match(EMAIL_RE)?.[0]?.toLowerCase() ?? ""
  const header = sections.header ?? []
  // Profile links live in the header (or summary); links inside projects belong to projects.
  data.links = collectLinks([...header, ...(sections.summary ?? [])].join("\n"), embeddedLinks)

  const { name, headline, location } = parseHeader(header)
  data.profile.name = name
  data.profile.headline = headline
  data.profile.location = location

  data.profile.bio = (sections.summary ?? []).map(stripBullet).join(" ").replace(/\s+/g, " ").trim()
  data.experience = parseExperience(sections.experience ?? [])
  data.education = parseEducation(sections.education ?? [])
  data.projects = parseProjects(sections.projects ?? [])
  data.skills = parseSkills(sections.skills ?? [])

  const safe = fitToSchema(data)
  const warnings: string[] = []
  if (!safe.profile.name) warnings.push("We couldn't find your name.")
  if (!sections.experience) warnings.push("No experience section found.")
  if (!sections.education) warnings.push("No education section found.")
  if (!sections.skills) warnings.push("No skills section found.")
  return { data: safe, warnings }
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

function clean(line: string) {
  return line
    .replace(/[ \t]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[|•·]\s*/, (m) => (m.startsWith("•") ? m : ""))
    .trim()
}

function headingOf(line: string): Exclude<Section, "header"> | null {
  if (line.length > 40 || BULLET_RE.test(line)) return null
  const key = line
    .toLowerCase()
    .replace(/[:：]$/, "")
    .replace(/[^\p{L}& ]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
  for (const [section, names] of Object.entries(SECTION_HEADINGS)) {
    if (names.includes(key)) return section as Exclude<Section, "header">
  }
  return null
}

function splitSections(lines: string[]) {
  const out: Partial<Record<Section, string[]>> = {}
  let current: Section = "header"
  for (const line of lines) {
    const heading = headingOf(line)
    if (heading) {
      current = heading
      out[current] ??= []
      continue
    }
    ;(out[current] ??= []).push(line)
  }
  return out
}

/* ------------------------------------------------------------------ */
/* Header: name, headline, location                                    */
/* ------------------------------------------------------------------ */

function isContactish(text: string) {
  return EMAIL_RE.test(text) || PHONE_RE.test(text) || /https?:\/\/|www\.|linkedin|github\.com/i.test(text)
}

function looksLikeName(text: string) {
  const words = text.split(" ")
  return (
    words.length >= 2 &&
    words.length <= 5 &&
    text.length <= 50 &&
    !/\d|@/.test(text) &&
    words.every((w) => /^[\p{Lu}][\p{L}'.-]*$/u.test(w) || w === w.toUpperCase())
  )
}

function parseHeader(header: string[]) {
  // Split "Cairo, Egypt | +20 100 | me@x.com" style lines into parts.
  const parts = header.flatMap((l) => l.split(/\s+[|•·]\s+|\s{3,}/)).map((p) => p.trim()).filter(Boolean)

  let name = ""
  let headline = ""
  let location = ""
  for (const part of parts) {
    if (isContactish(part)) continue
    if (!location && LOCATION_RE.test(part) && !looksLikeName(part)) {
      location = part
      continue
    }
    if (!name && looksLikeName(part)) {
      name = titleCase(part)
      continue
    }
    if (name && !headline && part.length <= 120 && !/[.!?]$/.test(part)) {
      headline = part
    }
  }
  return { name, headline, location }
}

function titleCase(text: string) {
  if (text !== text.toUpperCase()) return text
  return text.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, sep, ch: string) => sep + ch.toUpperCase())
}

/* ------------------------------------------------------------------ */
/* Links                                                               */
/* ------------------------------------------------------------------ */

const KNOWN_SITES: [RegExp, string][] = [
  [/github\.com/i, "GitHub"],
  [/gitlab\.com/i, "GitLab"],
  [/linkedin\.com/i, "LinkedIn"],
  [/(twitter|x)\.com/i, "X"],
  [/behance\.net/i, "Behance"],
  [/dribbble\.com/i, "Dribbble"],
  [/medium\.com/i, "Medium"],
  [/dev\.to/i, "DEV"],
  [/stackoverflow\.com/i, "Stack Overflow"],
  [/youtube\.com/i, "YouTube"],
  [/instagram\.com/i, "Instagram"],
]

/** Top-level domains we accept for bare links like "rasm.app" (so "Next.js" isn't a link). */
const COMMON_TLDS = new Set(
  "com net org io dev app me co ai design tech site page info xyz blog cv portfolio studio codes digital online website one link sh so to gg tv fm ly eg sa ae uk de fr es it nl pl in pk ng ke za ca us au br mx jo lb ma tn dz kw qa om bh tr".split(" "),
)

function isLinkish(raw: string) {
  if (/^https?:\/\//i.test(raw) || /^www\./i.test(raw)) return true
  const host = raw.split("/")[0]!.toLowerCase()
  const tld = host.split(".").pop() ?? ""
  return COMMON_TLDS.has(tld)
}

function collectLinks(text: string, embedded: string[]): PortfolioLink[] {
  const withoutEmails = text.replace(new RegExp(EMAIL_RE.source, "g"), " ")
  const found = [...embedded, ...[...withoutEmails.matchAll(URL_RE)].map((m) => m[1]!).filter(isLinkish)]
  const seen = new Set<string>()
  const links: PortfolioLink[] = []
  for (let raw of found) {
    if (!raw || raw.startsWith("mailto:") || raw.startsWith("tel:") || EMAIL_RE.test(raw)) continue
    raw = raw.replace(/[.)]+$/, "")
    // Skip things that look like file names or versions, not sites.
    if (!/[a-z]{2,}\.[a-z]{2,}/i.test(raw) || /\.(pdf|docx?|png|jpe?g)$/i.test(raw)) continue
    const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
    const key = url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "").toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    const label = KNOWN_SITES.find(([re]) => re.test(url))?.[1] ?? "Website"
    links.push({ label, url })
  }
  // Profiles first, then everything else; cap to the schema's limit.
  return links.sort((a, b) => Number(a.label === "Website") - Number(b.label === "Website")).slice(0, 10)
}

/* ------------------------------------------------------------------ */
/* Dated entries (experience, education)                               */
/* ------------------------------------------------------------------ */

type Block = { head: string[]; body: string[]; start: string; end: string }

function stripBullet(line: string) {
  return line.replace(BULLET_RE, "").trim()
}

function isBullet(line: string) {
  return BULLET_RE.test(line)
}

function normalizeDate(value: string) {
  if (new RegExp(`^${PRESENT}$`, "i").test(value)) return ""
  return value.replace(/\s+/g, " ").replace(/^(\w)(\w*)/, (_, a: string, b: string) => a.toUpperCase() + b.toLowerCase())
}

/** Is this a short line that could be a title ("Frontend Developer", "Acme Inc.")? */
function isHeadish(line: string) {
  return !isBullet(line) && line.length <= 110 && !/[.;]$/.test(line)
}

/**
 * Groups lines into entries. An entry is anchored by a line with a date range
 * (or a single year); up to two title-like lines right above it belong to it.
 */
function splitDatedBlocks(lines: string[]): Block[] {
  const dateAt = lines.map((l) => RANGE_RE.exec(l) ?? (isHeadish(l) ? SINGLE_DATE_RE.exec(l) : null))
  const anchors = dateAt.flatMap((m, i) => (m ? [i] : []))
  if (anchors.length === 0) return []

  const blocks: Block[] = []
  let bodyStartOfPrev = 0
  anchors.forEach((a, n) => {
    // Title lines: up to 2 head-ish lines directly above the date line,
    // not taken by the previous entry's title lines.
    let headStart = a
    while (headStart > bodyStartOfPrev && a - headStart < 2 && isHeadish(lines[headStart - 1]!) && !dateAt[headStart - 1]) {
      headStart--
    }
    if (n > 0) blocks[n - 1]!.body = lines.slice(bodyStartOfPrev, headStart)

    const m = dateAt[a]!
    const dateLineRest = lines[a]!.replace(m[0], " ").replace(/[|,–—-]\s*$|^\s*[|,–—-]/g, "").replace(/\s+/g, " ").trim()
    const head = [...lines.slice(headStart, a), ...(dateLineRest && !/^[()|,\s-]*$/.test(dateLineRest) ? [dateLineRest] : [])]
    const isRange = m.length > 2 && m[2] !== undefined
    blocks.push({
      head,
      body: [],
      start: normalizeDate(m[1]!),
      end: isRange ? normalizeDate(m[2]!) : "",
    })
    // A single year (no range) is an end date, e.g. a graduation year.
    if (!isRange) {
      blocks[n]!.end = blocks[n]!.start
      blocks[n]!.start = ""
    }
    bodyStartOfPrev = a + 1
  })
  blocks[blocks.length - 1]!.body = lines.slice(bodyStartOfPrev)
  return blocks
}

const TRAILING_LOCATION_RE = /,\s*((?:[A-Z][\p{L}.'-]+ ?)+,\s*(?:[A-Z][\p{L}.'-]+ ?)+|Remote)\s*$/u

/** Splits "Role at Company" / "Role | Company, City, Country" / "Company — Role" into parts. */
function headParts(head: string[]) {
  return head
    .flatMap((l) => {
      // Keep a trailing "City, Country" together as one part.
      const loc = TRAILING_LOCATION_RE.exec(l)
      const rest = loc ? l.slice(0, loc.index) : l
      const parts = rest.split(/\s+(?:\||•|·|—|–|-|@|at)\s+|,\s+(?=[A-Z])/)
      return loc ? [...parts, loc[1]!.trim()] : parts
    })
    .map((p) => p.replace(/^[(\s]+|[)\s,]+$/g, "").trim())
    .filter(Boolean)
}

const JOB_TITLE_RE =
  /\b(engineer|developer|designer|manager|lead|head|intern|internship|analyst|consultant|specialist|director|officer|architect|scientist|writer|editor|assistant|associate|coordinator|founder|co-founder|owner|administrator|admin|technician|teacher|instructor|tutor|researcher|programmer|freelancer|contractor|representative|executive|strategist|marketer|accountant|recruiter|product|vp|cto|ceo|cfo|coo|president|trainee|volunteer|member|staff|principal|senior|junior|sr\.?|jr\.?)\b/i

/** Decides which of the first two parts is the role and which is the company. */
function roleAndCompany(parts: string[]): [string, string] {
  const [a = "", b = ""] = parts
  if (b && JOB_TITLE_RE.test(b) && !JOB_TITLE_RE.test(a)) return [b, a]
  return [a, b]
}

function describe(body: string[], max: number) {
  const text = body
    .map((l) => (isBullet(l) ? `• ${stripBullet(l)}` : l))
    // Join wrapped lines of the same bullet/paragraph.
    .reduce<string[]>((acc, line) => {
      const prev = acc[acc.length - 1]
      if (prev !== undefined && !line.startsWith("•") && !/[.:!?]$/.test(prev)) acc[acc.length - 1] = `${prev} ${line}`
      else acc.push(line)
      return acc
    }, [])
    .join("\n")
  return text.slice(0, max)
}

function parseExperience(lines: string[]): PortfolioExperience[] {
  const blocks = splitDatedBlocks(lines)
  return blocks.map((b) => {
    const parts = headParts(b.head)
    const location = parts.find((p) => LOCATION_RE.test(p)) ?? ""
    const [role, company] = roleAndCompany(parts.filter((p) => p !== location))
    return {
      role,
      company,
      location,
      start: b.start,
      end: b.end,
      description: describe(b.body, 1000),
    }
  })
}

function parseEducation(lines: string[]): PortfolioEducation[] {
  const blocks = splitDatedBlocks(lines)
  if (blocks.length === 0 && lines.length > 0) {
    // No dates: treat each school line as an entry.
    return lines
      .filter((l) => SCHOOL_RE.test(l))
      .map((l) => ({ school: l, degree: "", start: "", end: "" }))
  }
  return blocks.map((b) => {
    const parts = headParts(b.head)
    const allText = [...b.head, ...b.body]
    const school = parts.find((p) => SCHOOL_RE.test(p)) ?? allText.find((l) => SCHOOL_RE.test(l)) ?? parts[0] ?? ""
    const degree =
      parts.find((p) => p !== school && DEGREE_RE.test(p)) ??
      allText.map(stripBullet).find((l) => l !== school && DEGREE_RE.test(l)) ??
      parts.find((p) => p !== school && !LOCATION_RE.test(p)) ??
      ""
    return { school, degree, start: b.start, end: b.end }
  })
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

const TECH_LINE_RE = /^(?:tech(?:nologies)?|stack|tech stack|tools|built with|skills)\s*[:：-]\s*/i

function parseProjects(lines: string[]): PortfolioProject[] {
  const projects: PortfolioProject[] = []
  let current: { title: string; body: string[] } | null = null

  const flush = () => {
    if (!current) return
    const tagsLine = current.body.find((l) => TECH_LINE_RE.test(stripBullet(l)))
    const body = current.body.filter((l) => l !== tagsLine)
    // "Name (React, Node)" or "Name | React, Node" in the title line.
    const titleMatch = /^(.+?)\s*(?:\((.+)\)|\|\s*(.+))$/.exec(current.title)
    const name = (titleMatch?.[1] ?? current.title).replace(RANGE_RE, "").replace(/[\s|–—-]+$/, "").trim()
    const tagSource = tagsLine ? stripBullet(tagsLine).replace(TECH_LINE_RE, "") : (titleMatch?.[2] ?? titleMatch?.[3] ?? "")
    const urlMatch = [...[current.title, ...body].join(" ").matchAll(URL_RE)].map((m) => m[1]!).find(isLinkish)
    projects.push({
      name: (urlMatch ? name.replace(urlMatch, "") : name).trim().slice(0, 80),
      description: describe(body.map((l) => (urlMatch ? l.replace(urlMatch, "") : l).trim()).filter(Boolean), 600),
      url: urlMatch ? (/^https?:\/\//i.test(urlMatch) ? urlMatch : `https://${urlMatch}`) : "",
      image: "",
      tags: splitList(tagSource).slice(0, 12),
    })
    current = null
  }

  for (const line of lines) {
    const startsNew = !isBullet(line) && isHeadish(line) && !TECH_LINE_RE.test(line) && (!current || current.body.length > 0)
    if (startsNew) {
      flush()
      current = { title: line, body: [] }
    } else if (current) {
      current.body.push(line)
    } else {
      current = { title: stripBullet(line), body: [] }
    }
  }
  flush()
  return projects.filter((p) => p.name)
}

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

function splitList(text: string) {
  return text
    .split(/\s*(?:,|;|\||•|·|\/(?=\s)|\s{2,})\s*/)
    .map((s) => s.replace(/^and\s+/i, "").replace(/[.]$/, "").trim())
    .filter((s) => s.length > 0 && s.length <= 40)
}

function parseSkills(lines: string[]) {
  const skills = lines.flatMap((line) => {
    // "Languages: TypeScript, Go" -> drop the category label.
    const body = stripBullet(line).replace(/^[\p{L} &/]{2,30}:\s*/u, "")
    return splitList(body)
  })
  const seen = new Set<string>()
  return skills.filter((s) => {
    const k = s.toLowerCase()
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

/* ------------------------------------------------------------------ */
/* Final safety net                                                    */
/* ------------------------------------------------------------------ */

/** Trims everything to the schema's limits so the result always validates. */
function fitToSchema(d: PortfolioData): PortfolioData {
  const cut = (s: string, n: number) => s.slice(0, n).trim()
  const validUrl = (u: string) => (/^https?:\/\/\S+$/i.test(u) && u.length <= 500 ? u : "")
  const result: PortfolioData = {
    profile: {
      name: cut(d.profile.name, 80),
      headline: cut(d.profile.headline, 120),
      bio: cut(d.profile.bio, 2000),
      avatar: "",
      location: cut(d.profile.location, 80),
      email: portfolioSchema.shape.profile.shape.email.safeParse(d.profile.email).success ? d.profile.email : "",
    },
    links: d.links.map((l) => ({ label: cut(l.label, 40), url: validUrl(l.url) })).filter((l) => l.url).slice(0, 10),
    experience: d.experience
      .filter((e) => e.role || e.company)
      .slice(0, 20)
      .map((e) => ({
        role: cut(e.role, 80),
        company: cut(e.company, 80),
        location: cut(e.location, 80),
        start: cut(e.start, 30),
        end: cut(e.end, 30),
        description: cut(e.description, 1000),
      })),
    projects: d.projects.slice(0, 20).map((p) => ({
      name: cut(p.name, 80),
      description: cut(p.description, 600),
      url: validUrl(p.url),
      image: "",
      tags: p.tags.map((t) => cut(t, 30)).filter(Boolean).slice(0, 12),
    })),
    education: d.education
      .filter((e) => e.school || e.degree)
      .slice(0, 10)
      .map((e) => ({ school: cut(e.school, 100), degree: cut(e.degree, 100), start: cut(e.start, 30), end: cut(e.end, 30) })),
    skills: d.skills.map((s) => cut(s, 40)).filter(Boolean).slice(0, 40),
  }
  // Should never fail, but never hand the editor invalid data.
  return portfolioSchema.safeParse(result).success ? result : structuredClone(emptyPortfolio)
}
