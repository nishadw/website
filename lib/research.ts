export type Paper = {
  id: string
  title: string
  // Where it appeared, or where it is headed.
  publisher: string
  year?: number
  // Author status, and nothing else.
  status: string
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
  bibtex?: string
}

export const SELF = "Nishad Wajge"

// The single source for paper titles. Projects that are papers resolve their
// title from here, so the two can never drift apart. Newest first.
// Citation details are from Crossref and arXiv.
export const allResearch: Paper[] = [
  {
    id: "first-passage",
    title: "Neural Stochastic Differential Equations for Portfolio Risk",
    publisher: "In preparation",
    status: "First author",
    href: "",
  },
  {
    id: "difficulty",
    title: "Easy2Hard-Bench",
    publisher: "NeurIPS 2024",
    year: 2024,
    status: "Research assistant",
    href: "https://neurips.cc/virtual/2024/poster/97554",
    publishedTitle:
      "Easy2Hard-Bench: Standardized Difficulty Labels for Profiling LLM Performance and Generalization",
    details: "Datasets and Benchmarks Track",
  },
  {
    id: "match-play",
    title: "A Game-Theoretic Study of Adversary Strategy in Golf",
    publisher: "Computational Statistics",
    year: 2024,
    status: "First author",
    href: "https://link.springer.com/article/10.1007/s00180-024-01555-5",
    authors: ["Nishad Wajge", "Gautier Stauffer"],
    publishedTitle:
      "Should sports professionals consider their adversary’s strategy? A case study of match play in golf",
    details: "40(4), 2005–2029",
    doi: "10.1007/s00180-024-01555-5",
    bibtex: `@article{wajge2024matchplay,
  title   = {Should sports professionals consider their adversary's strategy? A case study of match play in golf},
  author  = {Wajge, Nishad and Stauffer, Gautier},
  journal = {Computational Statistics},
  volume  = {40},
  number  = {4},
  pages   = {2005--2029},
  year    = {2024},
  doi     = {10.1007/s00180-024-01555-5}
}`,
  },
  {
    id: "triage",
    title: "Using Model Classification to Detect Bias in Hospital Triaging",
    publisher: "Annals of Biomedical Science and Engineering",
    year: 2023,
    status: "Co-author",
    href: "https://www.biomedscijournal.com/journals/abse/abse-aid1022.php",
    alsoIn: "JUST Health, Stanford School of Medicine, 2022",
    authors: ["Patrick Ting", "Aayaan Sahu", "Nishad Wajge", "Vineet Rao", "Hiresh Poosarla", "Phil Mui"],
    details: "7(1), 024",
    doi: "10.29328/journal.abse.1001022",
    bibtex: `@article{ting2023triage,
  title   = {Using Model Classification to Detect Bias in Hospital Triaging},
  author  = {Ting, Patrick and Sahu, Aayaan and Wajge, Nishad and Rao, Vineet and Poosarla, Hiresh and Mui, Phil},
  journal = {Annals of Biomedical Science and Engineering},
  volume  = {7},
  number  = {1},
  pages   = {024},
  year    = {2023},
  doi     = {10.29328/journal.abse.1001022}
}`,
  },
]

export const paperById = (id: string) => allResearch.find((p) => p.id === id)

// "NeurIPS 2024", "Computational Statistics, 2024", "In preparation".
export const venueLine = (p: Paper) =>
  p.year && !p.publisher.includes(String(p.year)) ? `${p.publisher}, ${p.year}` : p.publisher
