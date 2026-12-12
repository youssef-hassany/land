"use client"

import { Fragment, type ReactNode } from "react"
import {
  AwardIcon,
  BriefcaseIcon,
  FolderGit2Icon,
  GraduationCapIcon,
  LinkIcon,
  MilestoneIcon,
  PackageIcon,
  SparklesIcon,
  StoreIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react"
import {
  emptyEducation,
  emptyExperience,
  emptyLink,
  emptyProject,
  type PortfolioData,
} from "@/lib/schema"
import type { ThemeKind } from "@/themes/types"
import { ListEditor, TagsField, TextAreaField, TextField } from "./fields"
import { ImageField } from "./image-field"

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="rounded-lg border-2 border-brand-forest bg-card p-5 shadow-block-sm">
      <div className="mb-5 flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-md border-2 border-brand-forest bg-primary text-primary-foreground">
          <Icon className="size-4" />
        </span>
        <div>
          <h2 className="font-heading font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

type SectionId = "profile" | "links" | "experience" | "projects" | "education" | "skills"

/** The same fields, worded and ordered for a person or for a brand. */
const COPY = {
  portfolio: {
    order: ["profile", "links", "experience", "projects", "education", "skills"] as SectionId[],
    profile: {
      icon: UserIcon,
      title: "Profile",
      description: "Who you are, at a glance.",
      name: "Full name",
      headline: "Headline",
      headlinePlaceholder: "Frontend developer who loves design",
      image: "Photo",
      imageHint: "A square photo works best. It's resized automatically.",
      bio: "About you",
      bioPlaceholder: "A few sentences about what you do and what you care about.",
    },
    links: {
      icon: LinkIcon,
      title: "Links",
      description: "GitHub, LinkedIn, your blog…",
      labelPlaceholder: "GitHub",
      urlPlaceholder: "https://github.com/you",
    },
    experience: {
      icon: BriefcaseIcon,
      title: "Experience",
      description: "Jobs, freelance work, internships.",
      item: "Position",
      add: "Add position",
      role: "Role",
      rolePlaceholder: "Frontend Engineer",
      company: "Company",
      endPlaceholder: "Present",
      locationPlaceholder: "Remote",
      details: "What you did",
    },
    projects: {
      icon: FolderGit2Icon,
      title: "Projects",
      description: "Things you've built or made.",
      item: "Project",
      add: "Add project",
      tagsPlaceholder: "React, Design",
    },
    education: {
      icon: GraduationCapIcon,
      title: "Education",
      description: "Degrees, bootcamps, courses.",
      item: "School",
      add: "Add education",
      school: "School",
      degree: "Degree",
    },
    skills: {
      icon: SparklesIcon,
      title: "Skills",
      description: "Tools, languages and strengths.",
      placeholder: "TypeScript, Figma, Public speaking",
    },
  },
  brand: {
    order: ["profile", "links", "projects", "skills", "experience", "education"] as SectionId[],
    profile: {
      icon: StoreIcon,
      title: "Brand",
      description: "Who you are and what you promise.",
      name: "Brand name",
      headline: "Tagline",
      headlinePlaceholder: "Coffee worth waking up for.",
      image: "Logo",
      imageHint: "A PNG with a transparent background works best.",
      bio: "About the brand",
      bioPlaceholder: "What you make, who it's for, and why you started.",
    },
    links: {
      icon: LinkIcon,
      title: "Links",
      description: "The first one is your main button. The rest go in the footer.",
      labelPlaceholder: "Shop now",
      urlPlaceholder: "https://yourbrand.com/shop",
    },
    experience: {
      icon: MilestoneIcon,
      title: "Milestones",
      description: "Moments in your story: a launch, a new location.",
      item: "Milestone",
      add: "Add milestone",
      role: "Title",
      rolePlaceholder: "Opened our first café",
      company: "Partner (optional)",
      endPlaceholder: "",
      locationPlaceholder: "Alexandria",
      details: "What happened",
    },
    projects: {
      icon: PackageIcon,
      title: "Products and services",
      description: "What you offer. The first one is featured.",
      item: "Product",
      add: "Add product or service",
      tagsPlaceholder: "New, Organic",
    },
    education: {
      icon: AwardIcon,
      title: "Recognition",
      description: "Awards, certifications, press.",
      item: "Recognition",
      add: "Add recognition",
      school: "Given by",
      degree: "Award or title",
    },
    skills: {
      icon: SparklesIcon,
      title: "Highlights",
      description: "Short reasons to choose you.",
      placeholder: "Free delivery, Handmade, Open late",
    },
  },
} satisfies Record<ThemeKind, unknown>

export function ContentForm({
  kind,
  data,
  onChange,
}: {
  kind: ThemeKind
  data: PortfolioData
  onChange: (data: PortfolioData) => void
}) {
  const copy = COPY[kind]
  const set = <K extends keyof PortfolioData>(key: K, value: PortfolioData[K]) => onChange({ ...data, [key]: value })
  const setProfile = (key: keyof PortfolioData["profile"], value: string) =>
    set("profile", { ...data.profile, [key]: value })

  const sections: Record<SectionId, ReactNode> = {
    profile: (
      <Section icon={copy.profile.icon} title={copy.profile.title} description={copy.profile.description}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label={copy.profile.name} value={data.profile.name} onChange={(v) => setProfile("name", v)} maxLength={80} />
          <TextField
            label="Location"
            value={data.profile.location}
            onChange={(v) => setProfile("location", v)}
            placeholder="Cairo, Egypt"
            maxLength={80}
          />
        </div>
        <TextField
          label={copy.profile.headline}
          value={data.profile.headline}
          onChange={(v) => setProfile("headline", v)}
          placeholder={copy.profile.headlinePlaceholder}
          maxLength={120}
        />
        <ImageField
          label={copy.profile.image}
          shape={kind === "brand" ? "logo" : "avatar"}
          value={data.profile.avatar}
          onChange={(v) => setProfile("avatar", v)}
          description={copy.profile.imageHint}
        />
        <TextAreaField
          label={copy.profile.bio}
          value={data.profile.bio}
          onChange={(v) => setProfile("bio", v)}
          placeholder={copy.profile.bioPlaceholder}
          maxLength={2000}
          rows={5}
        />
        <TextField
          label="Contact email"
          type="email"
          value={data.profile.email}
          onChange={(v) => setProfile("email", v)}
          placeholder="you@example.com"
          description="Shown publicly on your site."
        />
      </Section>
    ),
    links: (
      <Section icon={copy.links.icon} title={copy.links.title} description={copy.links.description}>
        <ListEditor
          items={data.links}
          onChange={(v) => set("links", v)}
          createItem={() => ({ ...emptyLink })}
          itemTitle={(l, i) => l.label || `Link ${i + 1}`}
          addLabel="Add link"
          max={10}
          renderItem={(link, update) => (
            <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
              <TextField label="Label" value={link.label} onChange={(v) => update({ label: v })} placeholder={copy.links.labelPlaceholder} maxLength={40} />
              <TextField label="URL" type="url" value={link.url} onChange={(v) => update({ url: v })} placeholder={copy.links.urlPlaceholder} />
            </div>
          )}
        />
      </Section>
    ),
    experience: (
      <Section icon={copy.experience.icon} title={copy.experience.title} description={copy.experience.description}>
        <ListEditor
          items={data.experience}
          onChange={(v) => set("experience", v)}
          createItem={() => ({ ...emptyExperience })}
          itemTitle={(e, i) => [e.role, e.company].filter(Boolean).join(" · ") || `${copy.experience.item} ${i + 1}`}
          addLabel={copy.experience.add}
          max={20}
          renderItem={(job, update) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label={copy.experience.role} value={job.role} onChange={(v) => update({ role: v })} placeholder={copy.experience.rolePlaceholder} maxLength={80} />
                <TextField label={copy.experience.company} value={job.company} onChange={(v) => update({ company: v })} maxLength={80} />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <TextField label="Start" value={job.start} onChange={(v) => update({ start: v })} placeholder="2022" maxLength={30} />
                <TextField label="End" value={job.end} onChange={(v) => update({ end: v })} placeholder={copy.experience.endPlaceholder} maxLength={30} />
                <TextField label="Location" value={job.location} onChange={(v) => update({ location: v })} placeholder={copy.experience.locationPlaceholder} maxLength={80} />
              </div>
              <TextAreaField
                label={copy.experience.details}
                value={job.description}
                onChange={(v) => update({ description: v })}
                maxLength={1000}
                rows={3}
              />
            </>
          )}
        />
      </Section>
    ),
    projects: (
      <Section icon={copy.projects.icon} title={copy.projects.title} description={copy.projects.description}>
        <ListEditor
          items={data.projects}
          onChange={(v) => set("projects", v)}
          createItem={() => ({ ...emptyProject, tags: [] })}
          itemTitle={(p, i) => p.name || `${copy.projects.item} ${i + 1}`}
          addLabel={copy.projects.add}
          max={20}
          renderItem={(project, update) => (
            <>
              <TextField label="Name" value={project.name} onChange={(v) => update({ name: v })} maxLength={80} />
              <TextAreaField
                label="Description"
                value={project.description}
                onChange={(v) => update({ description: v })}
                maxLength={600}
                rows={3}
              />
              <TextField label="Link" type="url" value={project.url} onChange={(v) => update({ url: v })} placeholder="https://…" />
              <ImageField label="Image" value={project.image} onChange={(v) => update({ image: v })} />
              <TagsField label="Tags" value={project.tags} onChange={(v) => update({ tags: v })} placeholder={copy.projects.tagsPlaceholder} />
            </>
          )}
        />
      </Section>
    ),
    education: (
      <Section icon={copy.education.icon} title={copy.education.title} description={copy.education.description}>
        <ListEditor
          items={data.education}
          onChange={(v) => set("education", v)}
          createItem={() => ({ ...emptyEducation })}
          itemTitle={(e, i) => e.school || `${copy.education.item} ${i + 1}`}
          addLabel={copy.education.add}
          max={10}
          renderItem={(edu, update) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label={copy.education.school} value={edu.school} onChange={(v) => update({ school: v })} maxLength={100} />
                <TextField label={copy.education.degree} value={edu.degree} onChange={(v) => update({ degree: v })} maxLength={100} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Start" value={edu.start} onChange={(v) => update({ start: v })} placeholder="2018" maxLength={30} />
                <TextField label="End" value={edu.end} onChange={(v) => update({ end: v })} placeholder="2022" maxLength={30} />
              </div>
            </>
          )}
        />
      </Section>
    ),
    skills: (
      <Section icon={copy.skills.icon} title={copy.skills.title} description={copy.skills.description}>
        <TagsField
          label={copy.skills.title}
          value={data.skills}
          onChange={(v) => set("skills", v)}
          placeholder={copy.skills.placeholder}
        />
      </Section>
    ),
  }

  return (
    <div className="space-y-4">
      {copy.order.map((id) => (
        <Fragment key={id}>{sections[id]}</Fragment>
      ))}
    </div>
  )
}
