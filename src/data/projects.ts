import type { Project } from "@/types/portfolio";

export const projects: readonly Project[] = [
  {
    slug: "nipun-platform",
    title: "Nipun",
    subtitle: "AI Resume Screening & Skill-Gap Intelligence Platform",
    shortDescription:
      "Semantic resume screening with role-calibrated ranking and explainable skill-gap insights.",
    fullDescription:
      "Nipun is an end-to-end AI hiring intelligence platform that analyzes candidate resumes against job descriptions using a seven-stage semantic matching and explainability pipeline, replacing rigid keyword filters with transparent scoring.",
    tags: ["FastAPI", "spaCy", "Supabase", "Firebase"],
    repositoryUrl: "https://github.com/saaket2006/nipun-platform",
    liveUrl: "https://nipun-platform.web.app/",
    media: {
      type: "image",
      src: "/api/media/dd1bb3380e1940bdf99eb8392810b7f0c47c1ff5f76c215400617d5120993fa4",
      alt: "Nipun AI resume screener and ranking platform interface preview",
      caption: "Nipun application preview",
    },
    overview: {
      problem:
        "Conventional ATS filters rely on brittle exact keyword matches, missing semantic equivalents (such as K8s for Kubernetes) and offering little explanation for why a candidate scored poorly.",
      solution:
        "Built a modular seven-stage orchestration pipeline that extracts skills via spaCy NER, resolves semantic aliases, applies one of eight role-specific scoring profiles, and generates auditable XAI breakdowns and actionable recommendations.",
    },
    features: [
      "Seven-stage orchestration pipeline carrying request timings and metadata through extraction, matching, scoring, and XAI explanation.",
      "Eight role-calibrated scoring profiles (including AI Engineer, Backend, Frontend, Data Scientist, DevOps, and Fresh Grad).",
      "Resume version tracking with comparison reliability badges across identical job descriptions and engine versions.",
      "Separate recruiter and candidate workflows with lifecycle-managed recommendations (ACTIVE, COMPLETED, DISMISSED, EXPIRED).",
    ],
    techStack: [
      {
        category: "Frontend",
        items: ["HTML5", "Modular ES JavaScript", "Tailwind CSS v3", "GSAP"],
      },
      {
        category: "Backend",
        items: ["FastAPI", "Uvicorn", "Gunicorn", "Pydantic", "SlowAPI"],
      },
      {
        category: "AI and Machine Learning",
        items: ["spaCy (en_core_web_sm)", "scikit-learn", "TF-IDF Vectorization"],
      },
      {
        category: "Database and Storage",
        items: ["Supabase PostgreSQL", "SQLAlchemy", "Alembic"],
      },
      {
        category: "Authentication and Security",
        items: ["Firebase Auth", "PyJWT", "bcrypt", "cryptography"],
      },
      {
        category: "Deployment and Hosting",
        items: ["Firebase Hosting", "Render"],
      },
      {
        category: "Testing",
        items: ["pytest", "httpx"],
      },
    ],
    architecture: [
      "1. Document Ingestion  -  Parses PDF and DOCX resumes via PyPDF2 and python-docx.",
      "2. Skill Extraction  -  Extracts technical and soft skills using spaCy NER and regex heuristics.",
      "3. Semantic Matching  -  Maps acronyms and aliases against a curated skill knowledge base.",
      "4. Adaptive Scoring & XAI  -  Applies role-specific weights and outputs per-skill attribution and recommendations.",
    ],
  },
  {
    slug: "voyage-ai",
    title: "Voyage AI",
    subtitle: "Full-Stack Travel Discovery & Itinerary Planner",
    shortDescription:
      "Travel discovery and day-by-day itinerary planner with live weather integration and transparent budgets.",
    fullDescription:
      "Voyage AI unifies destination exploration, accommodation and dining discovery, attraction selection, and day-by-day trip scheduling into a single full-stack platform built around a zero-fabrication data provenance model.",
    tags: ["Spring Boot", "React", "TypeScript", "MySQL"],
    repositoryUrl: "https://github.com/saaket2006/Voyage-AI",
    media: {
      type: "image",
      src: "/api/media/ceaf0ac8b14f476f99994a7d72cc419a0f22efe29deeb7bede6be590ad3122f5",
      alt: "Voyage AI travel discovery hero interface",
      caption: "Destination discovery prototype",
    },
    gallery: [
      {
        type: "image",
        src: "/api/media/67c001c183f51b60207ec60410e0fce56e52e876b88d71ee0d8f312b451fca52",
        alt: "Voyage AI transparent trip budget breakdown interface",
        caption: "Budget estimation view",
      },
    ],
    overview: {
      problem:
        "Travelers juggle disconnected tools for destination research, weather checks, hotel/activity planning, and budget tracking - while AI planners often fabricate prices or availability.",
      solution:
        "Engineered a decoupled modular monolith with field-level provenance envelopes (VERIFIED, ESTIMATED, UNVERIFIED), real Open-Meteo weather integration, and explicit HTTP 503 degradation rather than synthetic fallbacks.",
    },
    features: [
      "Destination discovery backed by Wikimedia ingestion and live Open-Meteo weather forecasts.",
      "Day-by-day itinerary scheduling across accommodations, dining, and attractions.",
      "Transparent trip budget estimation with explicit data provenance status.",
      "JWT-secured REST API with Flyway-managed relational schema migrations.",
    ],
    techStack: [
      {
        category: "Frontend",
        items: ["React 18", "TypeScript", "Vite", "Tailwind CSS", "Lucide React"],
      },
      {
        category: "Backend",
        items: ["Java 17", "Spring Boot 4", "Spring Data JPA", "Hibernate"],
      },
      {
        category: "APIs and External Integrations",
        items: ["Open-Meteo API", "Wikimedia Data"],
      },
      {
        category: "Database and Storage",
        items: ["MySQL 8.0", "Flyway", "H2 (Tests)"],
      },
      {
        category: "Authentication and Security",
        items: ["Spring Security", "JWT"],
      },
      {
        category: "Testing",
        items: ["Playwright (Java)", "JUnit 5", "AssertJ", "Vitest"],
      },
      {
        category: "DevOps and CI/CD",
        items: ["Docker", "Docker Compose", "Maven"],
      },
    ],
    architecture: [
      "1. React + Vite Client  -  Editorial discovery interface communicating with the REST API on port 8081.",
      "2. Spring Boot Modular Monolith  -  Handles domain validation, JWT auth, weather adapters, and itinerary budgeting.",
      "3. Persistence & Infra  -  MySQL 8.0 with versioned Flyway migrations orchestrated via Docker Compose.",
    ],
  },
  {
    slug: "actionsync-ai",
    title: "ActionSync AI",
    subtitle: "Multi-Agent Meeting Intelligence & Accountability Platform",
    shortDescription:
      "Multi-agent platform turning meeting audio into validated tasks, timelines, and risks.",
    fullDescription:
      "ActionSync AI is a multi-agent meeting intelligence platform that transcribes conversations locally on GPU, orchestrates nine specialized Google ADK agents to extract validated decisions and action items, and maps dependencies in a knowledge graph.",
    tags: ["Google ADK", "Gemini", "FastAPI", "Faster-Whisper"],
    repositoryUrl: "https://github.com/saaket2006/ActionSync-AI",
    media: {
      type: "image",
      src: "/api/media/43a673ed4a3c2f6991cc4a12c6f86f82ab3bdac9ec7d55ffec80ed8daa977951",
      alt: "ActionSync AI multi-agent workflow diagram",
      caption: "Multi-agent orchestration workflow",
      fit: "contain",
    },
    gallery: [
      {
        type: "image",
        src: "/api/media/de9c8894341649684406e574f58942566f7e693f6c8d78fa61d6862dfa693d34",
        alt: "ActionSync AI system architecture diagram",
        caption: "System architecture overview",
        fit: "contain",
      },
    ],
    overview: {
      problem:
        "Raw meeting recordings often leave decisions buried, task owners and deadlines ambiguous, and cross-meeting risks untracked.",
      solution:
        "Combined local CUDA-accelerated Whisper transcription with nine parallel Google ADK agents, a validation gate for owners and dates, Bhashini/Gemini multilingual translation, and a NetworkX dependency graph.",
    },
    features: [
      "Local GPU speech-to-text via Faster-Whisper (CTranslate2 CUDA float16) and FFmpeg.",
      "Nine specialized Google ADK agents extracting summaries, tasks, timelines, and risks in parallel.",
      "Validator agent enforcing explicit task ownership, dates, and deadline consistency.",
      "Multilingual translation via Bhashini API (regional Indian languages) and Gemini.",
      "NetworkX entity-dependency graph and automated PDF/Markdown executive report export.",
    ],
    techStack: [
      {
        category: "Frontend",
        items: ["Streamlit"],
      },
      {
        category: "Backend",
        items: ["FastAPI", "Uvicorn", "Pydantic", "Python 3.11"],
      },
      {
        category: "LLMs and AI Frameworks",
        items: ["Google ADK", "Google Gemini (google-genai)"],
      },
      {
        category: "AI and Machine Learning",
        items: ["Faster-Whisper", "PyTorch (CUDA 12.1)", "NetworkX"],
      },
      {
        category: "APIs and External Integrations",
        items: ["Bhashini Translation API"],
      },
      {
        category: "Database and Storage",
        items: ["SQLAlchemy", "Alembic", "SQLite / PostgreSQL"],
      },
      {
        category: "Libraries and Utilities",
        items: ["FFmpeg", "PyMuPDF", "passlib", "python-jose"],
      },
      {
        category: "DevOps and CI/CD",
        items: ["Docker"],
      },
    ],
    architecture: [
      "1. Audio Ingestion  -  Faster-Whisper transcribes meeting audio locally on CUDA float16.",
      "2. Parallel Agent Orchestration  -  Nine Google ADK agents decompose summaries, tasks, risks, and timelines.",
      "3. Validation & Graph  -  Validator checks task accountability while NetworkX updates entity relationships.",
      "4. Persistence & Export  -  SQLAlchemy/Alembic stores structured records and PyMuPDF generates PDF briefs.",
    ],
  },
  {
    slug: "evidence-grounded-misinformation-verification",
    title: "Evidence-Grounded Verification",
    subtitle: "Conflict, Temporal & Uncertainty-Aware Fact Verification",
    shortDescription:
      "Claim verification with hybrid retrieval, NLI, conflict checks, and abstention.",
    fullDescription:
      "An auditable misinformation verification system that decomposes news and social claims into atomic subclaims, retrieves supporting or contradicting evidence via two-stage hybrid search, models temporal and source conflicts, and abstains with INSUFFICIENT_EVIDENCE when uncertainty is high.",
    tags: ["PyTorch", "Transformers", "FastAPI", "React"],
    repositoryUrl:
      "https://github.com/saaket2006/Evidence-Grounded-Misinformation-Verification-with-Conflict-Temporal-and-Uncertainty-Aware-Reasoning",
    media: {
      type: "pipeline",
      label: "Verification Pipeline",
      steps: [
        "Claim Decomposition",
        "BM25 + MiniLM Retrieval",
        "Cross-Encoder + NLI",
        "Uncertainty & Abstention",
      ],
      caption: "Evidence-grounded verification architecture",
    },
    overview: {
      problem:
        "Closed-book LLM fact-checkers hallucinate verdicts, force binary True/False labels when evidence is missing, and ignore temporal or conflicting source signals.",
      solution:
        "Designed an eight-stage evidence-grounded pipeline with hybrid retrieval, cross-encoder re-ranking, NLI classification, parallel temporal/conflict analyzers, and calibrated uncertainty estimation supporting first-class abstention.",
    },
    features: [
      "Atomic subclaim decomposition and two-stage hybrid retrieval (Okapi BM25 + all-MiniLM-L6-v2).",
      "Cross-encoder re-ranking (ms-marco-MiniLM-L-6-v2) paired with DistilBERT-MNLI entailment.",
      "Parallel temporal mismatch and inter-source conflict analysis.",
      "Multi-signal uncertainty estimator emitting SUPPORTED, CONTRADICTED, or INSUFFICIENT_EVIDENCE.",
    ],
    techStack: [
      {
        category: "Frontend",
        items: ["React 19", "TypeScript", "Vite", "GSAP", "Lucide React"],
      },
      {
        category: "Backend",
        items: ["FastAPI", "Uvicorn", "Pydantic", "Python 3.11"],
      },
      {
        category: "AI and Machine Learning",
        items: [
          "PyTorch",
          "Hugging Face Transformers",
          "Sentence-Transformers",
          "rank-bm25",
          "spaCy",
          "scikit-learn",
        ],
      },
      {
        category: "Testing",
        items: ["pytest (89 tests)", "Node test runner"],
      },
    ],
    architecture: [
      "1. Retrieval  -  Atomic claims query Okapi BM25 + dense MiniLM embeddings, re-ranked by a cross-encoder.",
      "2. Reasoning  -  DistilBERT-MNLI classifies evidence while temporal and conflict modules score contradictions.",
      "3. Calibration & Abstention  -  Uncertainty estimator aggregates entropy, conflict, and retrieval deficit to decide or abstain.",
    ],
    methodology: {
      summary:
        "Evaluated on a held-out FEVER test split (N=60) over a 100-document Wikipedia corpus across four progressive ablation experiments (A–D).",
      metrics: [
        { label: "Baseline Claim-Only Acc", value: "33.33%" },
        { label: "Full System Accuracy", value: "43.33%" },
        { label: "Full System Macro-F1", value: "0.3841" },
        { label: "Selective Accuracy (Abstention)", value: "62.50%" },
        { label: "Calibration Error (ECE)", value: "0.2675" },
      ],
    },
  },
  {
    slug: "nlp-text-classification-categorization",
    title: "Tri-Tiered LLM Active Learning",
    subtitle: "Cost-Efficient Text Classification Under Zero Test Leakage",
    shortDescription:
      "Three-tier active learning router combining DistilBERT, local Ollama LLMs, and human escalation.",
    fullDescription:
      "A research framework for cost-efficient text classification that routes samples dynamically across a frozen-backbone DistilBERT classifier, a local Ollama reasoning LLM (qwen2.5:3b), and a simulated human oracle under a strict zero test-set contamination protocol.",
    tags: ["PyTorch", "Transformers", "Ollama", "Streamlit"],
    repositoryUrl:
      "https://github.com/saaket2006/nlp-text-classification-categorization",
    media: {
      type: "pipeline",
      label: "Tri-Tiered Router",
      steps: [
        "Tier 1: DistilBERT",
        "Entropy Gate (τ1, τ2)",
        "Tier 2: Ollama qwen2.5:3b",
        "Tier 3: Human Oracle",
      ],
      caption: "Uncertainty-aware three-tier active learning flow",
    },
    overview: {
      problem:
        "Running large LLMs on every text sample is expensive, while lightweight encoders struggle on ambiguous edge cases - and careless tuning often leaks test distribution statistics.",
      solution:
        "Built an uncertainty-aware router calibrated strictly on validation splits that resolves confident cases with DistilBERT, escalates medium-entropy samples to a local LLM, and reserves human annotation for extreme uncertainty.",
    },
    features: [
      "Strict four-way split isolation (train_initial, al_pool, val_calibration, untouched test).",
      "Entropy and confidence threshold calibration exclusively on validation data.",
      "Five routing baselines (STANDARD, TIER2_ONLY, NO_TIER2, NO_ENTROPY, RANDOM) with multi-seed CIs.",
      "Six-tab Streamlit and Plotly analytics dashboard for calibration, reliability, and ablation curves.",
    ],
    techStack: [
      {
        category: "AI and Machine Learning",
        items: ["PyTorch (CUDA 12.1)", "Hugging Face Transformers", "DistilBERT", "scikit-learn", "SciPy"],
      },
      {
        category: "LLMs and AI Frameworks",
        items: ["Ollama (qwen2.5:3b)"],
      },
      {
        category: "Frontend",
        items: ["Streamlit", "Plotly"],
      },
      {
        category: "Libraries and Utilities",
        items: ["Datasets", "NumPy", "Pandas", "PyYAML", "tqdm"],
      },
      {
        category: "Testing",
        items: ["unittest"],
      },
    ],
    architecture: [
      "1. Tier 1 Encoder  -  DistilBERT classification head scores incoming samples and outputs calibrated probabilities.",
      "2. Uncertainty Engine  -  Routes low-entropy samples directly, medium-entropy to Tier 2, and high-entropy to Tier 3.",
      "3. Active Learning Loop  -  Incorporates newly resolved labels without touching the held-out test split.",
    ],
    methodology: {
      summary:
        "Benchmarked on IMDb (500 test samples, 3 seeds) under the Zero Test-Set Contamination Protocol, plus experiment logs for AG News, DBpedia-14, and Emotion.",
      metrics: [
        { label: "Tier 1 Accuracy", value: "79.00% ± 0.40%" },
        { label: "Final System Accuracy", value: "86.07% ± 0.50%" },
        { label: "Weighted F1", value: "0.8596" },
        { label: "Calibration Error (ECE)", value: "0.1250 → 0.0731" },
        { label: "Human Escalation Rate", value: "0.13% ± 0.12%" },
      ],
    },
  },
  {
    slug: "meet2action",
    title: "Meet2Action",
    subtitle: "GPU-Accelerated Local Meeting-to-Action Pipeline",
    shortDescription:
      "Local GPU pipeline turning meeting audio into structured summaries and action matrices.",
    fullDescription:
      "Meet2Action is a GPU-accelerated AI system (in development) that processes meeting audio, video, and text through Faster-Whisper and hybrid Ollama/Gemini reasoning to output structured intents, topic summaries, and task matrices.",
    tags: ["FastAPI", "React 19", "Faster-Whisper", "Ollama"],
    repositoryUrl: "https://github.com/saaket2006/meet2action",
    media: {
      type: "pipeline",
      label: "Meeting Pipeline",
      steps: [
        "Audio / Video Input",
        "Faster-Whisper (CUDA)",
        "Ollama / Gemini LLM",
        "Action Matrix JSON",
      ],
      caption: "Local-first meeting intelligence pipeline",
    },
    overview: {
      problem:
        "Teams spend significant time manually extracting action items, owners, and deadlines from long meeting recordings.",
      solution:
        "Paired local CUDA float16 Whisper transcription with a hybrid Ollama/Gemini summarizer outputting strict JSON action matrices (task, assignee, deadline, priority) to a React 19 + TypeScript interface.",
    },
    features: [
      "Local GPU transcription with Faster-Whisper (CTranslate2 CUDA float16) and FFmpeg.",
      "Hybrid inference switching between local Ollama (qwen2.5) and Google Gemini.",
      "Structured JSON extraction for Core Meeting Intent, Topic Summary, and Action Matrix.",
      "Natural-language deadline parsing via dateparser and PostgreSQL persistence via SQLAlchemy.",
    ],
    techStack: [
      {
        category: "Frontend",
        items: ["React 19", "TypeScript", "Vite 6", "Tailwind CSS", "Firebase"],
      },
      {
        category: "Backend",
        items: ["FastAPI", "Uvicorn", "SQLAlchemy", "asyncpg"],
      },
      {
        category: "AI and Machine Learning",
        items: ["Faster-Whisper", "PyTorch (CUDA 11.8)", "CTranslate2"],
      },
      {
        category: "LLMs and AI Frameworks",
        items: ["Ollama (Qwen 2.5 / Llama 3)", "Google Gemini (google-genai)"],
      },
      {
        category: "Libraries and Utilities",
        items: ["ffmpeg-python", "dateparser", "python-multipart"],
      },
    ],
    architecture: [
      "1. Media Processing  -  FFmpeg extracts audio streams for CUDA float16 Faster-Whisper transcription.",
      "2. Hybrid Agent  -  Summarizer maps transcripts into strict JSON intent and task schemas.",
      "3. Client Delivery  -  Response mapper serves structured action matrices to the React 19 UI.",
    ],
    methodology: {
      summary:
        "Measured end-to-end latency on a 7-minute meeting audio sample using an RTX 2050 (4GB VRAM, CUDA 12.4).",
      metrics: [
        { label: "Whisper ASR (7-min audio)", value: "~42s" },
        { label: "Local Qwen 2.5 (7B)", value: "~28–30s" },
        { label: "Cloud Gemini Fallback", value: "~2–5s" },
        { label: "Total End-to-End", value: "~70–75s (Local)" },
      ],
    },
  },
  {
    slug: "youtube-video-summarization-system",
    title: "YouTube Study Guide AI",
    subtitle: "Multi-Agent Lecture Note & Q&A Generator",
    shortDescription:
      "Multi-agent YouTube summarizer turning long videos into structured lecture notes and Q&A.",
    fullDescription:
      "A local-first multi-agent system built with Google ADK, Whisper, and Ollama that transforms long technical or educational YouTube videos into structured, lecture-style study guides with optional translation and session Q&A.",
    tags: ["Google ADK", "Whisper", "Ollama", "Streamlit"],
    repositoryUrl:
      "https://github.com/saaket2006/youtube-video-summarization-system",
    media: {
      type: "pipeline",
      label: "5-Agent ADK Flow",
      steps: [
        "Transcript / Whisper",
        "12k-Char Chunking",
        "Chunk + Final Summarizers",
        "Validator & Q&A Agent",
      ],
      caption: "Deterministic multi-agent video summarization pipeline",
    },
    overview: {
      problem:
        "Long educational videos and lectures without structured notes or captions are slow to review and hard to query later.",
      solution:
        "Built a deterministic five-agent Google ADK pipeline that retrieves captions or transcribes audio locally via Whisper, summarizes chunks in parallel with Ollama, validates readability, and supports follow-up Q&A.",
    },
    features: [
      "Dual transcript ingestion: official YouTube transcripts with automatic yt-dlp + Whisper fallback.",
      "Context-preserving ~12k-character transcript chunking (~80–90s for a 20-minute video).",
      "Dedicated formatter, parallel chunk/final summarizer, translator, validator, and Q&A agents.",
      "Zero-API-cost local execution with Ollama (qwen2.5:3b) and Streamlit UI.",
    ],
    techStack: [
      {
        category: "Frontend",
        items: ["Streamlit"],
      },
      {
        category: "LLMs and AI Frameworks",
        items: ["Google ADK", "Ollama (qwen2.5:3b)", "OpenAI SDK"],
      },
      {
        category: "AI and Machine Learning",
        items: ["OpenAI Whisper", "PyTorch"],
      },
      {
        category: "Libraries and Utilities",
        items: ["FFmpeg", "youtube-transcript-api", "yt-dlp", "pytube", "Pydantic"],
      },
    ],
    architecture: [
      "1. Retrieval  -  Fetches YouTube captions or extracts audio via yt-dlp + FFmpeg for local Whisper transcription.",
      "2. Parallel Summarization  -  Formatter and chunk summarizers process 12k-char batches before final synthesis.",
      "3. Validation & Q&A  -  Validator checks academic structure while the query agent answers follow-ups from session history.",
    ],
  },
  {
    slug: "port-congestion-prediction",
    title: "Port Congestion Predictor",
    subtitle: "Random Forest Shipment Delay Forecasting & Decision Policy",
    shortDescription:
      "Leakage-free Random Forest model forecasting 6-hour port congestion delays with threshold tuning.",
    fullDescription:
      "An operational early-warning machine learning system that predicts whether a commercial port will experience shipment delays (>12h) in the next 6-hour interval, featuring strict chronological splitting, bootstrap confidence intervals, and an interactive Streamlit dashboard.",
    tags: ["Scikit-Learn", "Pandas", "Streamlit", "Pytest"],
    repositoryUrl:
      "https://github.com/saaket2006/aiqon-assignment-predicting-port-congestion-and-shipment-delays",
    media: {
      type: "image",
      src: "/api/media/8c05230d15eae9bf80500cfdfaaa6cdbd60a18a9fe90304f0494cc737bc254c9",
      alt: "Precision, recall, and F1 threshold tradeoff curve for port congestion model",
      caption: "Threshold policy tradeoff analysis",
      fit: "contain",
    },
    gallery: [
      {
        type: "image",
        src: "/api/media/7765407e91d044ca47f438861fb15f9a63a4ffcd72cfe76880dd59a345095d62",
        alt: "Random Forest feature importance plot for port congestion prediction",
        caption: "Feature importance analysis",
        fit: "contain",
      },
    ],
    overview: {
      problem:
        "Port dispatchers need advance warning of upcoming congestion delays, but naive models often leak future features or optimize accuracy on imbalanced datasets while missing actual delays.",
      solution:
        "Constructed a chronological 70/10/20 pipeline with within-port target shifting, balanced Random Forest classification, cost-aware threshold selection (0.40), and automated ReportLab PDF reporting.",
    },
    features: [
      "Strict target-leakage purging and chronological splitting across 2,495 prepared terminal rows (5 ports).",
      "Scikit-learn Pipeline + ColumnTransformer with OneHotEncoder and balanced Random Forest (100 trees, depth 6).",
      "2,000-resample bootstrap confidence intervals and expected-cost threshold tuning.",
      "23 pytest unit tests, 6-phase Streamlit AppTest smoke suite, and ReportLab PDF report generation.",
    ],
    techStack: [
      {
        category: "AI and Machine Learning",
        items: ["scikit-learn", "RandomForestClassifier", "joblib"],
      },
      {
        category: "Libraries and Utilities",
        items: ["Pandas", "NumPy", "Matplotlib", "ReportLab"],
      },
      {
        category: "Frontend",
        items: ["Streamlit"],
      },
      {
        category: "Testing",
        items: ["pytest", "Streamlit AppTest"],
      },
    ],
    architecture: [
      "1. Chronological Preparation  -  Shifts within-port delay targets (+6h) and enforces 70/10/20 time-ordered splits.",
      "2. Modeling & Policy  -  Trains balanced Random Forest and calibrates operational threshold (0.40) on validation data.",
      "3. Reporting & UI  -  Surfaces per-prediction situational explanations in Streamlit and exports technical PDFs.",
    ],
    methodology: {
      summary:
        "Evaluated on a chronological held-out test split (500 samples, 53 delays) against a majority-class DummyClassifier baseline.",
      metrics: [
        { label: "Baseline ROC-AUC / Recall", value: "0.5000 / 0.00%" },
        { label: "RF ROC-AUC", value: "0.7356" },
        { label: "Recall @ 0.40 Threshold", value: "58.49% (31/53)" },
        { label: "Accuracy @ 0.40 / 0.50", value: "78.00% / 85.80%" },
      ],
    },
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
