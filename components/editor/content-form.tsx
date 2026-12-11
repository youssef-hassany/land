"use client"

import type { ReactNode } from "react"
import {
  BriefcaseIcon,
  FolderGit2Icon,
  GraduationCapIcon,
  LinkIcon,
  SparklesIcon,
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
import { ListEditor, TagsField, TextAreaField, TextField } from "./fields"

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

export function ContentForm({
  data,
  onChange,
}: {
  data: PortfolioData
  onChange: (data: PortfolioData) => void
}) {
  const set = <K extends keyof PortfolioData>(key: K, value: PortfolioData[K]) => onChange({ ...data, [key]: value })
  const setProfile = (key: keyof PortfolioData["profile"], value: string) =>
    set("profile", { ...data.profile, [key]: value })

  return (
    <div className="space-y-4">
      <Section icon={UserIcon} title="Profile" description="Who you are, at a glance.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Full name" value={data.profile.name} onChange={(v) => setProfile("name", v)} maxLength={80} />
          <TextField
            label="Location"
            value={data.profile.location}
            onChange={(v) => setProfile("location", v)}
            placeholder="Cairo, Egypt"
            maxLength={80}
          />
        </div>
        <TextField
          label="Headline"
          value={data.profile.headline}
          onChange={(v) => setProfile("headline", v)}
          placeholder="Frontend developer who loves design"
          maxLength={120}
        />
        <TextAreaField
          label="About you"
          value={data.profile.bio}
          onChange={(v) => setProfile("bio", v)}
          placeholder="A few sentences about what you do and what you care about."
          maxLength={2000}
          rows={5}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Contact email"
            type="email"
            value={data.profile.email}
            onChange={(v) => setProfile("email", v)}
            placeholder="you@example.com"
            description="Shown publicly on your site."
          />
          <TextField
            label="Photo URL"
            type="url"
            value={data.profile.avatar}
            onChange={(v) => setProfile("avatar", v)}
            placeholder="https://…"
            description="Link to an image of you."
          />
        </div>
      </Section>

      <Section icon={LinkIcon} title="Links" description="GitHub, LinkedIn, your blog…">
        <ListEditor
          items={data.links}
          onChange={(v) => set("links", v)}
          createItem={() => ({ ...emptyLink })}
          itemTitle={(l, i) => l.label || `Link ${i + 1}`}
          addLabel="Add link"
          max={10}
          renderItem={(link, update) => (
            <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
              <TextField label="Label" value={link.label} onChange={(v) => update({ label: v })} placeholder="GitHub" maxLength={40} />
              <TextField label="URL" type="url" value={link.url} onChange={(v) => update({ url: v })} placeholder="https://github.com/you" />
            </div>
          )}
        />
      </Section>

      <Section icon={BriefcaseIcon} title="Experience" description="Jobs, freelance work, internships.">
        <ListEditor
          items={data.experience}
          onChange={(v) => set("experience", v)}
          createItem={() => ({ ...emptyExperience })}
          itemTitle={(e, i) => [e.role, e.company].filter(Boolean).join(" · ") || `Position ${i + 1}`}
          addLabel="Add position"
          max={20}
          renderItem={(job, update) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Role" value={job.role} onChange={(v) => update({ role: v })} placeholder="Frontend Engineer" maxLength={80} />
                <TextField label="Company" value={job.company} onChange={(v) => update({ company: v })} maxLength={80} />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <TextField label="Start" value={job.start} onChange={(v) => update({ start: v })} placeholder="2022" maxLength={30} />
                <TextField label="End" value={job.end} onChange={(v) => update({ end: v })} placeholder="Present" maxLength={30} />
                <TextField label="Location" value={job.location} onChange={(v) => update({ location: v })} placeholder="Remote" maxLength={80} />
              </div>
              <TextAreaField
                label="What you did"
                value={job.description}
                onChange={(v) => update({ description: v })}
                maxLength={1000}
                rows={3}
              />
            </>
          )}
        />
      </Section>

      <Section icon={FolderGit2Icon} title="Projects" description="Things you've built or made.">
        <ListEditor
          items={data.projects}
          onChange={(v) => set("projects", v)}
          createItem={() => ({ ...emptyProject, tags: [] })}
          itemTitle={(p, i) => p.name || `Project ${i + 1}`}
          addLabel="Add project"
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
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Link" type="url" value={project.url} onChange={(v) => update({ url: v })} placeholder="https://…" />
                <TextField label="Image URL" type="url" value={project.image} onChange={(v) => update({ image: v })} placeholder="https://…" />
              </div>
              <TagsField label="Tags" value={project.tags} onChange={(v) => update({ tags: v })} placeholder="React, Design" />
            </>
          )}
        />
      </Section>

      <Section icon={GraduationCapIcon} title="Education" description="Degrees, bootcamps, courses.">
        <ListEditor
          items={data.education}
          onChange={(v) => set("education", v)}
          createItem={() => ({ ...emptyEducation })}
          itemTitle={(e, i) => e.school || `School ${i + 1}`}
          addLabel="Add education"
          max={10}
          renderItem={(edu, update) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="School" value={edu.school} onChange={(v) => update({ school: v })} maxLength={100} />
                <TextField label="Degree" value={edu.degree} onChange={(v) => update({ degree: v })} maxLength={100} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Start" value={edu.start} onChange={(v) => update({ start: v })} placeholder="2018" maxLength={30} />
                <TextField label="End" value={edu.end} onChange={(v) => update({ end: v })} placeholder="2022" maxLength={30} />
              </div>
            </>
          )}
        />
      </Section>

      <Section icon={SparklesIcon} title="Skills" description="Tools, languages and strengths.">
        <TagsField
          label="Skills"
          value={data.skills}
          onChange={(v) => set("skills", v)}
          placeholder="TypeScript, Figma, Public speaking"
        />
      </Section>
    </div>
  )
}
