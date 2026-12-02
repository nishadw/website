export type ExpEntry = {
  id: string
  // The employer, used to group consecutive roles on the home page.
  org: string
  // The team within it, where the team is the thing worth naming.
  unit?: string
  role: string
  period: string
  location?: string
  points: string[]
  // Where a role's work is written up in full, the two link to each other
  // rather than being listed twice as if they were separate things.
  projectId?: string
}

// Single source of truth. The home page groups these by employer;
// /experience shows every role in full. Newest first.
//
// Two bullets a role, each one line at desktop width (about 80 characters):
// what the work was and what it was for. No figures and no stack.
export const allExperience: ExpEntry[] = [
  {
    id: "amazon",
    org: "Amazon",
    unit: "Smart Vehicles",
    role: "Software Engineer Intern",
    period: "Jun–Sep 2026",
    location: "Sunnyvale, CA",
    points: [
      "Shipped on-device speaker identification to a production vehicle fleet",
      "Designed the statistical test that decides when a retrained model ships",
    ],
  },
  {
    id: "amazon-leo",
    org: "Amazon",
    unit: "Leo",
    role: "ML Project Lead (contract)",
    period: "Jan–May 2026",
    location: "College Park, MD",
    projectId: "space-sustainability",
    points: [
      "Forecast international space policy a year ahead from published research",
      "Built the ingestion pipeline that made those signals reliable to forecast on",
    ],
  },
  {
    id: "mercor",
    org: "Mercor",
    role: "Software Engineer",
    period: "Nov 2025–May 2026",
    location: "San Francisco, CA",
    points: [
      "Built an RLHF preference-data pipeline for training LLM coding agents",
      "Benchmarked LLMs against human baselines in coding, science and cryptography",
    ],
  },
  {
    id: "gdit",
    org: "General Dynamics Information Technology",
    role: "Software Engineer Intern",
    period: "Jun–Aug 2025",
    location: "Annapolis Junction, MD",
    projectId: "atak",
    points: [
      "Delivered an edge vision system that streams object positions to operators",
      "Hardened its models against adversarial inputs and ran them fully on-device",
    ],
  },
  {
    id: "gdit-lead",
    org: "General Dynamics Information Technology",
    role: "ML Project Lead (contract)",
    period: "Jan–May 2025",
    location: "College Park, MD",
    points: [
      "Led a team building a retrieval assistant over an agency's record corpus",
      "Cut analyst search time from hours to minutes",
    ],
  },
  {
    id: "bah",
    org: "Booz Allen Hamilton",
    role: "Engineering Project Manager",
    period: "Sep–Dec 2024",
    location: "McLean, VA",
    points: [
      "Automated medical policy review, keeping human judgment at each decision",
      "Replaced a manual audit with one that surfaces only cases needing review",
    ],
  },
  {
    id: "irs",
    org: "Internal Revenue Service",
    role: "Software Engineer Intern",
    period: "Jan–Dec 2024",
    location: "Washington, DC",
    points: [
      "Delivered the data pipeline behind fraud detection for national tax filings",
      "Modernized the division's build system, removing a bottleneck for engineers",
    ],
  },
]

export type ExpGroup = { org: string; roles: ExpEntry[] }

// Consecutive roles at one employer collapse into a single block, so six rows
// on the home page read as four employers rather than six separate jobs.
export function groupExperience(entries: ExpEntry[] = allExperience): ExpGroup[] {
  return entries.reduce<ExpGroup[]>((groups, e) => {
    const last = groups[groups.length - 1]
    if (last && last.org === e.org) last.roles.push(e)
    else groups.push({ org: e.org, roles: [e] })
    return groups
  }, [])
}

// "Amazon Lab126" where there is a team worth naming, "Booz Allen Hamilton"
// where the employer is the whole name.
export const expName = (e: ExpEntry) => (e.unit ? `${e.org} ${e.unit}` : e.org)
