import { paperById } from "./research"

export type ProjectLink = { label: string; href: string }

export type Project = {
  id: string
  // Set when the project is a paper. The title then comes from lib/research.ts
  // rather than being written twice and allowed to drift.
  researchId?: string
  // Used only when there is no paper behind it.
  title?: string
  // A short form, for places the full title would wrap.
  short?: string
  // Two or three declarative sentences. Keywords carry the stack, so the prose
  // does not have to.
  blurb: string
  // Methods, not tools. A reader at a desk or a lab is looking for what the
  // work is made of, and a framework list tells them nothing they want.
  keywords: string[]
  links: ProjectLink[]
}

export const projectTitle = (p: Project) =>
  p.researchId ? (paperById(p.researchId)?.title ?? p.title ?? p.id) : (p.title ?? p.id)

export const projectShort = (p: Project) => p.short ?? projectTitle(p)

// Newest and heaviest first.
export const allProjects: Project[] = [
  {
    id: "first-passage",
    researchId: "first-passage",
    short: "Food waste reduction",
    blurb:
      "Ripeness is modeled as a latent diffusion seen only through photos of the fruit, with temperature setting its pace through Arrhenius kinetics. Spoilage is the first time it crosses a threshold, so the forecast is a full distribution over days left. The test is storage temperatures the model never trained on.",
    keywords: ["neural SDEs", "Arrhenius kinetics", "Fokker-Planck likelihood", "food waste"],
    links: [],
  },
  {
    id: "match-play",
    researchId: "match-play",
    short: "Match play as a stochastic game",
    blurb:
      "Should a professional play differently because of who they are across from? Posed as a two-player game on tour shot data, the answer is almost always no: the edge is real in a narrow band of situations and swamped everywhere else by not knowing your opponent well enough. To our knowledge, it was the first use of turn-based stochastic games for strategy in sport.",
    keywords: ["game theory", "Nash equilibrium", "stochastic games", "strategy iteration", "Markov decision processes"],
    links: [
      { label: "Paper", href: "https://link.springer.com/article/10.1007/s00180-024-01555-5" },
      { label: "Preprint", href: "https://arxiv.org/abs/2309.14403" },
      { label: "Repository", href: "https://github.com/nishadw/game-theory-golf" },
    ],
  },
  {
    id: "difficulty",
    researchId: "difficulty",
    short: "Difficulty calibration",
    blurb:
      "Benchmarks call a problem easy, medium or hard, which tells you almost nothing. This puts difficulty on a continuous scale learned from how people and models actually did, so accuracy becomes a curve and you can see exactly where a model gives out.",
    keywords: ["latent difficulty estimation", "item-response theory", "Glicko-2 rating", "LLM generalization"],
    links: [
      { label: "Paper", href: "https://arxiv.org/abs/2409.18433" },
      { label: "Repository", href: "https://github.com/umd-huang-lab/Easy2Hard-Bench" },
      {
        label: "Dataset",
        href: "https://huggingface.co/collections/furonghuang-lab/easy2hard-bench-666a0d26f3932ecb92c112c2",
      },
    ],
  },
  {
    id: "triage",
    researchId: "triage",
    short: "Trials of Triage",
    blurb:
      "Who gets admitted at the emergency room door, and what actually decided it. At the same severity, patients on federally run insurance were admitted less often than those on private plans. Language, against expectation, was not a barrier.",
    keywords: ["Shapley attribution", "game-theoretic interpretability", "ensemble classification"],
    links: [
      { label: "Paper", href: "https://www.biomedscijournal.com/journals/abse/abse-aid1022.php" },
      { label: "JUST Health", href: "https://web.stanford.edu/group/coedme_justhealt/cgi-bin/wordpress/wp-content/uploads/2022/12/JUSTHealth-Fall-2022-Edition.pdf" },
      { label: "Repository", href: "https://github.com/nishadw/trials-of-triage" },
    ],
  },
]

// Every piece of work belongs in exactly one place.
//
// A paper is research. The deliverable of an internship is that role, so it is
// written up under the role on /experience rather than standing beside it as a
// second thing with the same contents. What is left is work done on no one's
// payroll, which is its own category and worth saying so.
export const researchProjects = allProjects.filter((p) => p.researchId)

export const projectById = (id: string) => allProjects.find((p) => p.id === id)
