export type Paper = {
  id: string
  title: string
  // Where it appeared, or where it is headed.
  publisher: string
  year?: number
  href: string
  // The full author list, in published order, where Nishad is an author.
  // Omitted where he contributed without authorship.
  authors?: string[]
  // The title as published, where it differs from the short one above.
  publishedTitle?: string
  // A second place the same work appeared, such as an article alongside the journal paper.
  alsoIn?: string
  // Volume, issue and pages, as a citation would set them.
  details?: string
  doi?: string
  // Talks given on the paper.
  presented?: string[]
  // Set only where he contributed without authorship, so the page does not imply it.
  role?: string
  // The lab the work was done in, where no role line names it.
  lab?: string
  // Who paid for it.
  funding?: string
}

export const SELF = "Nishad Wajge"

// The single source for paper titles. Projects that are papers resolve their
// title from here, so the two can never drift apart. Newest first;
// within a year, first-author work leads.
// Citation details are from Crossref and arXiv.
export const allResearch: Paper[] = [
  {
    id: "first-passage",
    title: "Neural Stochastic Differential Equations for Food Waste Reduction",
    publisher: "In preparation",
    lab: "GAMMA Lab, University of Maryland",
    funding: "USDA",
    href: "",
  },
  {
    id: "match-play",
    title: "Should Sports Professionals Consider Their Adversary’s Strategy?",
    publisher: "Computational Statistics",
    year: 2024,
    href: "https://link.springer.com/article/10.1007/s00180-024-01555-5",
    authors: ["Nishad Wajge", "Gautier Stauffer"],
    publishedTitle:
      "Should sports professionals consider their adversary’s strategy? A case study of match play in golf",
    details: "40(4), 2005–2029",
    doi: "10.1007/s00180-024-01555-5",
    presented: ["INFORMS Annual Meeting, Indianapolis, October 2022 (youngest presenter)"],
  },
  {
    id: "difficulty",
    title: "Easy2Hard-Bench",
    publisher: "NeurIPS 2024",
    role: "Research assistant, Furong Huang Lab",
    year: 2024,
    href: "https://neurips.cc/virtual/2024/poster/97554",
    publishedTitle:
      "Easy2Hard-Bench: Standardized Difficulty Labels for Profiling LLM Performance and Generalization",
    details: "Datasets and Benchmarks Track",
  },
  {
    id: "triage",
    title: "Trials of Triage: Using Model Classification to Detect Bias in Hospital Triaging",
    publisher: "Annals of Biomedical Science and Engineering",
    year: 2023,
    href: "https://www.biomedscijournal.com/journals/abse/abse-aid1022.php",
    alsoIn: "JUST Health, Stanford School of Medicine, 2022",
    authors: ["Patrick Ting", "Aayaan Sahu", "Nishad Wajge", "Vineet Rao", "Hiresh Poosarla", "Phil Mui"],
    details: "7(1), 024",
    doi: "10.29328/journal.abse.1001022",
  },
]

export const paperById = (id: string) => allResearch.find((p) => p.id === id)

// "NeurIPS 2024", "Computational Statistics, 2024", "In preparation".
export const venueLine = (p: Paper) =>
  p.year && !p.publisher.includes(String(p.year)) ? `${p.publisher}, ${p.year}` : p.publisher
