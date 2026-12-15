import type { PortfolioData } from "@/lib/schema"
import type { Theme } from "./types"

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

/** Demo content for "brand" themes: a made-up coffee roaster. */
export const brandSampleData: PortfolioData = {
  profile: {
    name: "Northpour",
    headline: "Coffee worth waking up for.",
    bio: "Northpour is a small roastery by the sea. We buy from growers we know by name, roast twice a week, and ship every bag within a day of roasting.\n\nNo syrups, no secrets. Just good beans and the time to treat them well.",
    avatar: "",
    location: "Alexandria, Egypt",
    email: "hello@example.com",
  },
  links: [
    { label: "Order a bag", url: "https://example.com/shop" },
    { label: "Instagram", url: "https://example.com/instagram" },
    { label: "Wholesale", url: "https://example.com/wholesale" },
  ],
  experience: [
    {
      role: "One roaster, one garage",
      company: "",
      location: "",
      start: "2019",
      end: "",
      description: "We roasted 5 kg at a time and delivered by bicycle.",
    },
    {
      role: "The first café",
      company: "",
      location: "Alexandria",
      start: "2021",
      end: "",
      description: "Twelve seats, one long table, and a window onto the roaster.",
    },
    {
      role: "Beans in the mail",
      company: "",
      location: "",
      start: "2024",
      end: "",
      description: "Subscriptions opened, with a new coffee every month.",
    },
  ],
  projects: [
    {
      name: "House Blend",
      description: "Chocolate, toasted almond and a soft finish. The bag we open every morning, and the best place to start.",
      url: "https://example.com/house-blend",
      image: "",
      tags: ["Espresso", "Filter"],
    },
    {
      name: "Single Origins",
      description: "One farm, one harvest, roasted light. The list changes with the seasons.",
      url: "https://example.com/origins",
      image: "",
      tags: ["Filter"],
    },
    {
      name: "The Subscription",
      description: "A fresh bag at your door every two or four weeks. Skip or stop whenever you like.",
      url: "https://example.com/subscription",
      image: "",
      tags: ["Delivery"],
    },
    {
      name: "Brew Classes",
      description: "Two hours, six people, and more coffee than you should drink in an afternoon.",
      url: "",
      image: "",
      tags: ["In the café"],
    },
  ],
  education: [],
  skills: ["Roasted twice a week", "Shipped within a day", "Bought direct from growers"],
}

/** Demo content for clothing themes: a made-up linen and denim label. */
export const clothingSampleData: PortfolioData = {
  profile: {
    name: "Marsa",
    headline: "Clothes cut for warm days.",
    bio: "Marsa makes everyday clothes in linen, cotton and washed denim. We cut small runs in our own workshop, so every piece is checked by the person who sewed it.\n\nWhen something wears out, send it back. We mend it for free.",
    avatar: "",
    location: "Made in Alexandria, Egypt",
    email: "hello@example.com",
  },
  links: [
    { label: "Shop now", url: "https://example.com/shop" },
    { label: "Instagram", url: "https://example.com/instagram" },
    { label: "Size guide", url: "https://example.com/sizes" },
    { label: "Stockists", url: "https://example.com/stockists" },
  ],
  experience: [
    {
      role: "Two sewing machines",
      company: "",
      location: "",
      start: "2018",
      end: "",
      description: "We started with one shirt pattern and sold it to friends.",
    },
    {
      role: "Our own workshop",
      company: "",
      location: "Alexandria",
      start: "2021",
      end: "",
      description: "Cutting, sewing and mending moved under one roof.",
    },
    {
      role: "The first denim run",
      company: "",
      location: "",
      start: "2024",
      end: "",
      description: "Sixty jackets, washed by hand and numbered inside the collar.",
    },
  ],
  projects: [
    {
      name: "The Harbor Shirt",
      description: "Our first pattern, and still the one we wear most. Loose through the body, with a soft collar.",
      url: "https://example.com/harbor-shirt",
      image: "",
      tags: ["Linen", "XS to XXL"],
    },
    {
      name: "Wide Trousers",
      description: "High waist, deep pockets, and a hem you can roll.",
      url: "https://example.com/wide-trousers",
      image: "",
      tags: ["Cotton twill"],
    },
    {
      name: "Work Jacket",
      description: "Washed denim that softens with every wear.",
      url: "https://example.com/work-jacket",
      image: "",
      tags: ["Denim"],
    },
    {
      name: "Panel Skirt",
      description: "Six panels, an easy waistband, and plenty of movement.",
      url: "https://example.com/panel-skirt",
      image: "",
      tags: ["Linen"],
    },
  ],
  education: [],
  skills: ["Natural fibres only", "Cut and sewn in small runs", "Free repairs for life", "Wash cold, dry in the shade"],
}

/** The demo content that suits a theme. */
export function sampleDataFor({ meta, sample }: Theme) {
  return sample ?? (meta.kind === "brand" ? brandSampleData : sampleData)
}
