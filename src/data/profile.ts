import type { Profile } from "@/types/portfolio";

export const DEFAULT_HOME_HEADLINE = "Curiosity, Code & Intelligence";
export const DEFAULT_HOME_INTRODUCTION =
  "Combining AI, thoughtful engineering, and experimentation to build meaningful software.";
export const DEFAULT_HOME_ROLE = "AI & Software Engineer";

export const profile: Profile = {
  name: "Saaket Baldawa",
  title: DEFAULT_HOME_ROLE,
  headline: DEFAULT_HOME_HEADLINE,
  introduction: DEFAULT_HOME_INTRODUCTION,
  me: {
    sectionLabel: "01 / THE PERSON BEHIND THE SCREEN",
    headline: "Curious by nature. Builder by choice.",
    introParagraphs: [
      "I specialize in building end-to-end applications powered by large language models, small language models, and autonomous multi-agent systems.",
      "My work focuses on turning AI research and capabilities into practical, reliable software - spanning GPU-accelerated local pipelines, semantic search, and modern full-stack web platforms.",
    ],
    portrait: {
      src: "/api/media/29b7557ec6c5b61c3ae69201315eccbbe3ae89185ca2f61131e9430f65030624",
      alt: "Saaket Baldawa in a blue suit jacket and white shirt, standing in front of flowers",
      width: 1980,
      height: 1980,
    },
    journey: {
      id: "journey",
      eyebrow: "My Journey",
      heading: "Learning by building.",
      body: "Across public repositories and ongoing open-source work, my growth has been driven by building, learning, and shipping in public - from early ML experiments and pull requests to multi-agent and full-stack AI systems.",
      highlights: ["Open-source contributor", "Shipping in public"],
    },
    drives: {
      id: "drives",
      eyebrow: "What Drives Me",
      heading: "Making intelligence useful.",
      body: "I'm drawn to problems where reasoning meets real-world constraints: local-first inference with Ollama and Faster-Whisper, uncertainty-aware active learning, evidence-grounded verification, and explainable AI pipelines.",
      highlights: ["Agentic AI", "Local LLMs & SLMs", "NLP & Retrieval"],
    },
    approach: {
      id: "approach",
      eyebrow: "My Approach",
      heading: "Understand. Experiment. Build.",
      body: "Every system starts with clear boundaries - structured schemas, zero test-set contamination, hybrid retrieval, or explicit abstention when evidence is insufficient - before wrapping the pipeline in a fast, usable interface.",
      highlights: ["FastAPI & Python", "TypeScript & React", "Evaluated Pipelines"],
    },
    beyondCode: {
      id: "beyond-code",
      eyebrow: "Beyond the Code",
      heading: "Off the clock.",
      body: "When I'm not writing code or experimenting with new agent architectures, you'll usually find me gaming.",
    },
  },
};
