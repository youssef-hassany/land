import type { PortfolioData } from "@/lib/schema"

/**
 * Demo content used by the /themes gallery and as a starting point in the editor.
 * When building a theme, make sure it looks good with this data AND with an
 * almost-empty portfolio (just a name).
 */
export const sampleData: PortfolioData = {
  profile: {
    name: "Peter Parker",
    headline: "Product designer & front-end developer",
    bio: "I design and build calm, useful software. For the last six years I've worked with early-stage teams to turn rough ideas into products people enjoy using. I care about clear writing, accessible interfaces and shipping small things often.",
    avatar: "",
    location: "Queens, New York",
    email: "peter@example.com",
  },
  links: [
    { label: "GitHub", url: "https://github.com/example" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/example" },
    { label: "Dribbble", url: "https://dribbble.com/example" },
  ],
  experience: [
    {
      role: "Senior Product Designer",
      company: "Fieldnote",
      location: "Remote",
      start: "2022",
      end: "",
      description:
        "Lead designer for the core note-taking app. Rebuilt the design system, cut onboarding time in half and shipped offline sync.",
    },
    {
      role: "Design Engineer",
      company: "Harbor Labs",
      location: "New York",
      start: "2019",
      end: "2022",
      description:
        "Prototyped and shipped customer-facing dashboards in React. Worked closely with research to run weekly usability tests.",
    },
  ],
  projects: [
    {
      name: "Tidepool",
      description: "A tiny habit tracker that lives in your menu bar. 12k downloads.",
      url: "https://example.com/tidepool",
      image: "",
      tags: ["Swift", "Design"],
    },
    {
      name: "Open Palette",
      description: "An accessible color palette generator that checks contrast as you go.",
      url: "https://example.com/palette",
      image: "",
      tags: ["TypeScript", "Accessibility"],
    },
    {
      name: "Small Type",
      description: "A weekly newsletter about typography on the web.",
      url: "https://example.com/small-type",
      image: "",
      tags: ["Writing"],
    },
  ],
  education: [
    { school: "Empire State University", degree: "BA, Communication Design", start: "2014", end: "2018" },
  ],
  skills: ["Product design", "Figma", "React", "TypeScript", "Design systems", "User research"],
}
