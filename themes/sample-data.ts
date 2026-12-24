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

/** Demo content for hospitality themes: a made-up seaside hotel. */
export const hotelSampleData: PortfolioData = {
  profile: {
    name: "Hotel Amandine",
    headline: "Stay by the sea, the old-fashioned way.",
    bio: "Amandine has forty rooms, one lift, and a front door that has never been locked. We kept the brass keys, the striped awnings and the long breakfasts.\n\nThe rest is up to the sea.",
    avatar: "",
    location: "On the Corniche, Alexandria",
    email: "hello@example.com",
  },
  links: [
    { label: "Book a room", url: "https://example.com/book" },
    { label: "Instagram", url: "https://example.com/instagram" },
    { label: "How to find us", url: "https://example.com/map" },
  ],
  experience: [
    {
      role: "Opening night",
      company: "",
      location: "",
      start: "1931",
      end: "",
      description: "Two hundred guests, one orchestra, and a power cut at midnight.",
    },
    {
      role: "The pool",
      company: "",
      location: "",
      start: "1968",
      end: "",
      description: "Dug by hand, tiled in green, and full by June.",
    },
    {
      role: "Doors open again",
      company: "",
      location: "",
      start: "2022",
      end: "",
      description: "After four years of repairs, every shutter was back on its hinges.",
    },
  ],
  projects: [
    {
      name: "Sea View Rooms",
      description: "Tall windows, linen sheets and the sound of the harbour. Ask for the third floor.",
      url: "https://example.com/sea-view",
      image: "",
      tags: ["Two guests", "Breakfast included"],
    },
    {
      name: "The Tower Suite",
      description: "Up its own staircase, with a round bed and the best sunset in the city.",
      url: "https://example.com/tower-suite",
      image: "",
      tags: ["Two guests", "Private terrace"],
    },
    {
      name: "The Palm Court",
      description: "Dinner under the lamps, from seven until the last table leaves.",
      url: "https://example.com/palm-court",
      image: "",
      tags: ["Restaurant", "Open to everyone"],
    },
    {
      name: "The Pool",
      description: "Green tiles, striped parasols and cold lemonade.",
      url: "",
      image: "",
      tags: ["Guests only"],
    },
  ],
  education: [],
  skills: ["Breakfast until noon", "Every room faces the sea", "Dogs sleep free", "Real brass keys"],
}

/** Demo content for floral themes: a made-up flower studio. */
export const flowerSampleData: PortfolioData = {
  profile: {
    name: "Nada",
    headline: "Flowers for no reason at all.",
    bio: "Nada is Arabic for the dew on a petal. We are a small studio that grows, cuts and arranges flowers the way they look in a field: loose, bright and a little too much.",
    avatar: "",
    location: "Zamalek, Cairo",
    email: "hello@example.com",
  },
  links: [
    { label: "Send flowers", url: "https://example.com/shop" },
    { label: "Instagram", url: "https://example.com/instagram" },
    { label: "Weddings", url: "https://example.com/weddings" },
  ],
  experience: [
    {
      role: "A bucket on the pavement",
      company: "",
      location: "",
      start: "2017",
      end: "",
      description: "Forty stems, sold before lunch.",
    },
    {
      role: "Our own field",
      company: "",
      location: "",
      start: "2020",
      end: "",
      description: "Two acres by the river, and a lot to learn about slugs.",
    },
    {
      role: "The studio",
      company: "",
      location: "Zamalek",
      start: "2023",
      end: "",
      description: "A high ceiling, a long table and a door that is always open.",
    },
  ],
  projects: [
    {
      name: "The Weekly Bunch",
      description: "Whatever is best that morning, tied by hand and at your door by noon.",
      url: "https://example.com/weekly",
      image: "",
      tags: ["Delivery"],
    },
    {
      name: "Weddings",
      description: "Arches, tables and one very good bouquet. We take twelve a year.",
      url: "https://example.com/weddings",
      image: "",
      tags: ["By appointment"],
    },
    {
      name: "Single Stems",
      description: "One perfect flower, wrapped in paper. Often that is enough.",
      url: "https://example.com/stems",
      image: "",
      tags: ["In the studio"],
    },
    {
      name: "Arranging Classes",
      description: "Two hours, eight people, and an armful to take home.",
      url: "",
      image: "",
      tags: ["Saturdays"],
    },
  ],
  education: [],
  skills: ["Cut at dawn", "Grown by us", "No plastic, ever", "Delivered by noon"],
}

/** The demo content that suits a theme. */
export function sampleDataFor({ meta, sample }: Theme) {
  return sample ?? (meta.kind === "brand" ? brandSampleData : sampleData)
}
