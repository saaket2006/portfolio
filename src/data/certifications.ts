import type { CertificateCategory, CertificateItem } from "@/types/portfolio";

export const certificateCategories: readonly CertificateCategory[] = [
  {
    id: "genai-agents",
    label: "Generative AI & Agentic AI",
    icon: "sparkles",
  },
  {
    id: "ai-ml",
    label: "Artificial Intelligence & Machine Learning",
    icon: "brain",
  },
  {
    id: "cloud-enterprise",
    label: "Cloud & Enterprise Technologies",
    icon: "cloud",
  },
  {
    id: "programming-data",
    label: "Programming & Data Analytics",
    icon: "code",
  },
  {
    id: "academic-milestones",
    label: "Academic & Extracurricular Milestones",
    icon: "award",
  },
];

export const certifications: readonly CertificateItem[] = [
  // Generative AI & Agentic AI (10)
  {
    id: "ibm-rag-and-agentic-ai",
    title: "IBM RAG and Agentic AI",
    issuer: "IBM / Coursera",
    issueDate: "Jul 27, 2026",
    credentialType: "Professional Certificate",
    verificationUrl:
      "https://coursera.org/verify/professional-cert/EADH25EKKBBP",
    thumbnailUrl:
      "/api/media/df6d3968b61c5518ff2c7b1dde78c34bedc8ce345653ac7ce4b423dff12f92bb",
    documentUrl:
      "/api/media/13b87d6a14aa06cdcb5bdc7fe8c525e74b16b91f8676da4244d24dd6a249f9b5",
    documentType: "pdf",
    categoryId: "genai-agents",
  },
  {
    id: "agentic-ai-foundations-oracle",
    title: "Agentic AI Certified Foundations Associate",
    issuer: "Oracle",
    issueDate: "Jul 28, 2026",
    credentialType: "Certification",
    credentialId: "323416351AAI26OFA",
    thumbnailUrl:
      "/api/media/2a0a57ab00442bcbb5ccb22d4c20997a12ffac22c7f6d883194e3a82256c6002",
    documentUrl:
      "/api/media/03edbe435574c09bef9a90a86f6b951aeb5e33ef6da235d38f0dc8c7bf11d48c",
    documentType: "pdf",
    categoryId: "genai-agents",
  },
  {
    id: "ibm-agentic-ai-langgraph-crewai",
    title: "Agentic AI with LangGraph, CrewAI, AutoGen and BeeAI",
    issuer: "IBM / Coursera",
    issueDate: "Jul 27, 2026",
    credentialType: "Course Completion",
    verificationUrl: "https://coursera.org/verify/924G01GOM3PF",
    thumbnailUrl:
      "/api/media/50038a18d85c485fa07c0e80e6ade5c534b1cf243dad982b93fd25c43d8531ba",
    documentUrl:
      "/api/media/332bc8765e7b2b1c2446f10a0b6d0a7a0831a8f8453911bcc34ea57fa4502754",
    documentType: "pdf",
    categoryId: "genai-agents",
  },
  {
    id: "ibm-build-ai-agents-mcp",
    title: "Build AI Agents using MCP",
    issuer: "IBM / Coursera",
    issueDate: "Jul 27, 2026",
    credentialType: "Course Completion",
    verificationUrl: "https://coursera.org/verify/ENXFF622RRDC",
    thumbnailUrl:
      "/api/media/d66f7b279cc3fda1db7491672471371284fe9602688295eaf65244eab6ce47d3",
    documentUrl:
      "/api/media/690489ef6b9f86e4fa8c2ad468c17f348b04ed61d8bd1db44a9170d4e6f917dc",
    documentType: "pdf",
    categoryId: "genai-agents",
  },
  {
    id: "ibm-rag-agentic-capstone",
    title: "RAG and Agentic AI Capstone Project",
    issuer: "IBM / Coursera",
    issueDate: "Jul 27, 2026",
    credentialType: "Course Completion",
    verificationUrl: "https://coursera.org/verify/7JJEKKW3FEK3",
    thumbnailUrl:
      "/api/media/b1890c59248fc3b96fa2a818c41571722d1467264929e402e7455a33ce11e8e2",
    documentUrl:
      "/api/media/5581ae6d98a1763d530c22407b26b9a5452c389ada72f00de8a7b8a36ff9fa88",
    documentType: "pdf",
    categoryId: "genai-agents",
  },
  {
    id: "google-cloud-gen-ai-academy-apac",
    title: "Google Cloud Gen AI Academy APAC 2026 – Cohort 2",
    issuer: "Google Cloud & Hack2skill",
    issueDate: "Jul 23, 2026",
    credentialType: "Course Completion",
    credentialId: "2026H2S07GCGENAIAPACC2-P02260",
    thumbnailUrl:
      "/api/media/bf7df3bab48f18a41f93523fb0d0dae3f41495f9eb44336b492d1681f55eb78c",
    documentUrl:
      "/api/media/234ed327a31f8f68cc4314888b069ff9a986e96a6b068f6e0f630d19b7a6a580",
    documentType: "pdf",
    categoryId: "genai-agents",
  },
  {
    id: "google-prompting-essentials",
    title: "Google Prompting Essentials",
    issuer: "Google / Coursera",
    issueDate: "Jun 8, 2026",
    credentialType: "Specialization",
    verificationUrl:
      "https://coursera.org/verify/specialization/FK4B4AAEJCK0",
    thumbnailUrl:
      "/api/media/10d7415d004c8dc68e6b3f392d989f57e11730e5b88451823895ff2c7182b99d",
    documentUrl:
      "/api/media/c866c2edc8009a75f0900fac76c96658d82a8d6a45f4170519b954cdbbc95549",
    documentType: "pdf",
    categoryId: "genai-agents",
  },
  {
    id: "kaggle-google-ai-agents",
    title: "5-Day AI Agents Intensive Course with Google",
    issuer: "Kaggle & Google",
    issueDate: "Dec 18, 2025",
    credentialType: "Course Completion",
    thumbnailUrl:
      "/api/media/6ea1441b2e79eed59036dbb5d532bd27ef9e7d915aeb4dae6f88fadc51d39ef3",
    documentUrl:
      "/api/media/bb607ed9b0d488715c545293f255fe4e8082458c0fefd742d9c7c3d042cefbe1",
    documentType: "pdf",
    categoryId: "genai-agents",
  },
  {
    id: "kaggle-google-vibe-coding",
    title: "5-Day AI Agents: Intensive Vibe Coding Course",
    issuer: "Kaggle & Google",
    issueDate: "Jul 30, 2026",
    credentialType: "Course Completion",
    thumbnailUrl:
      "/api/media/7dd6a62ef956579ca967b1ddead88d1538f03d108e42f069185b740431564c61",
    documentUrl:
      "/api/media/0e0c2e9040b2ad74d0d118c0962578ad78a5df8a375c38f6b7946babf6518b66",
    documentType: "pdf",
    categoryId: "genai-agents",
  },
  {
    id: "google-startups-prompt-to-prototype",
    title: "Startup School: Prompt to Prototype",
    issuer: "Google for Startups",
    issueDate: "Dec 15, 2025",
    credentialType: "Course Completion",
    thumbnailUrl:
      "/api/media/db484810b525fe5a3e6af1cd3bf942c687b29e9aa2cc3bc84c8361c0547c6042",
    documentUrl:
      "/api/media/ee44f17eafb001e70b7c2bd1ed2cafeda58c8d1ff83428ea52350b2d974ae632",
    documentType: "pdf",
    categoryId: "genai-agents",
  },

  // Artificial Intelligence & Machine Learning (7)
  {
    id: "google-ai-professional",
    title: "Google AI Professional Certificate",
    issuer: "Google",
    issueDate: "May 14, 2026",
    credentialType: "Professional Certificate",
    verificationUrl:
      "https://www.credly.com/badges/a0d9d7ea-d0e7-4673-b545-699bf0048469",
    thumbnailUrl:
      "/api/media/14b797282dc87d4cdd6e458477c93cd058245d9f76b5f173eabbf0352c10012c",
    documentUrl:
      "/api/media/0735769be7bda37c0e122dbdcabd19645adab7aeaeb5531fc5b94d2bc7f469e0",
    documentType: "pdf",
    categoryId: "ai-ml",
  },
  {
    id: "google-ai-essentials",
    title: "Google AI Essentials",
    issuer: "Google / Coursera",
    issueDate: "Jun 8, 2026",
    credentialType: "Specialization",
    verificationUrl:
      "https://coursera.org/verify/specialization/IM4CDTEV5VOJ",
    thumbnailUrl: "/api/media/442d8b8363af296f63753314937d71e4259a15cbb4a0323982f2c08865b46342",
    documentUrl: "/api/media/c09dc578ba2c449ce29c96ae8b95de1030579e4e3c6e84ada57d8e4240e468bd",
    documentType: "pdf",
    categoryId: "ai-ml",
  },
  {
    id: "ibm-ai-fundamentals",
    title: "Artificial Intelligence Fundamentals",
    issuer: "IBM SkillsBuild",
    issueDate: "Nov 16, 2025",
    credentialType: "Certification",
    verificationUrl:
      "https://www.credly.com/badges/ab2ab71a-4377-4a37-a385-ffc967216b3a",
    thumbnailUrl: "/api/media/bc1b1340229b9e7b4b9011e947067eda6009e0975d1cd3c63855edebd0c8f1b3",
    documentUrl: "/api/media/1f0c7235d8d385c8b886e494fcbd4c609b076aecfadcd917f27dc2ce504feb5f",
    documentType: "pdf",
    categoryId: "ai-ml",
  },
  {
    id: "ey-microsoft-ai-skills-passport",
    title: "AI Skills Passport",
    issuer: "EY & Microsoft",
    credentialType: "Course Completion",
    verificationUrl:
      "https://www.credly.com/badges/2e45f61f-ee36-4737-b0d7-24446354cb37",
    thumbnailUrl:
      "/api/media/23d607e9f11a2f93135daf589b19345cdb29caeb21bc51b6ae0e95af5fa3dfd7",
    documentUrl:
      "/api/media/2cd351f9857ed3f7418ec31c8fad3b385a2ff605c1b0d5d2c205d9437f4fddc5",
    documentType: "pdf",
    categoryId: "ai-ml",
  },
  {
    id: "iict-google-ai-readiness",
    title: "Foundation Course on AI Readiness",
    issuer: "IICT & Google",
    issueDate: "Aug 24, 2026",
    credentialType: "Course Completion",
    credentialId: "IICT-06062626792",
    thumbnailUrl:
      "/api/media/f4d5452803cd259b97e70e43dde9dee990f638d28ad0a2c73019a488255f0b0b",
    documentUrl:
      "/api/media/3800682217fc8cb56970fc6e46182dfa31aefd28320dc54db43fcc6026c19b97",
    documentType: "pdf",
    categoryId: "ai-ml",
  },
  {
    id: "infosys-ai-for-all",
    title: "Artificial Intelligence for All",
    issuer: "Infosys Springboard",
    issueDate: "May 13, 2025",
    credentialType: "Course Completion",
    verificationUrl: "https://verify.onwingspan.com/",
    thumbnailUrl: "/api/media/0da8c4d368361205c55b78e4aab842862141ae6bed82a9984758a82850e5a25f",
    documentUrl: "/api/media/5ed52a1dae8cf21fa5e8103806c3890f70b5764aabb07abfaaf16dc02e504e2b",
    documentType: "pdf",
    categoryId: "ai-ml",
  },
  {
    id: "kaggle-intro-to-ml",
    title: "Intro to Machine Learning",
    issuer: "Kaggle",
    credentialType: "Course Completion",
    thumbnailUrl: "/api/media/646c3f3cacb29d47edc2e2e905ab8d79c2c197e843980f140d2155abf0562057",
    documentUrl: "/api/media/bacf28e4ce56a703b3c18ff581a858f72806460b32115120698e1b92ad4168db",
    documentType: "image",
    categoryId: "ai-ml",
  },

  // Cloud & Enterprise Technologies (3)
  {
    id: "oci-ai-foundations-2025",
    title: "Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate",
    issuer: "Oracle",
    issueDate: "Nov 2, 2025",
    credentialType: "Certification",
    credentialId: "323416351OCI25AICFA",
    thumbnailUrl:
      "/api/media/41301a24ebbabf2f1a4a313dfe48d92f8698e5399d5056bad51dc516466f6828",
    documentUrl:
      "/api/media/51d80abe0f377790c4a7384d8e98adefb44f962a881fb444b58491f44a582bce",
    documentType: "pdf",
    categoryId: "cloud-enterprise",
  },
  {
    id: "aws-ai-practitioner-plan",
    title: "AWS Artificial Intelligence Practitioner Learning Plan",
    issuer: "AWS Training & Certification",
    issueDate: "Aug 2, 2026",
    credentialType: "Course Completion",
    thumbnailUrl:
      "/api/media/dd010becd22349ae73b26899a8818c27861549ebfb46c25d858f2c2a02181ecb",
    documentUrl:
      "/api/media/6ea2cd722f5a3671c12b419ffd0413443a275a10f6733610742cd88dc532169f",
    documentType: "pdf",
    categoryId: "cloud-enterprise",
  },
  {
    id: "servicenow-welcome-micro",
    title: "Micro-Certification - Welcome to ServiceNow",
    issuer: "ServiceNow",
    issueDate: "Jul 20, 2026",
    credentialType: "Certification",
    verificationUrl:
      "https://www.credly.com/badges/34d8a77c-0ea6-45fc-b0cc-96ece8a41119",
    thumbnailUrl:
      "/api/media/0fc8f722e94abc71a75c96d5ce74e9e54ccf4f65fae050f7674b6e03da94ecef",
    documentUrl:
      "/api/media/824fa163d20e90163ed681a9f3b9e38f3389ffdd58838bb28bcb7bfbaf8c0e08",
    documentType: "pdf",
    categoryId: "cloud-enterprise",
  },

  // Programming & Data Analytics (5)
  {
    id: "google-data-analytics",
    title: "Google Data Analytics Certificate",
    issuer: "Google",
    issueDate: "May 16, 2026",
    credentialType: "Professional Certificate",
    verificationUrl: "https://www.credly.com/go/HNJMuiPB",
    thumbnailUrl:
      "/api/media/1b177aa59f4eab2c7c7bea2c5713ee9f81264cfc9ec98cd79009f86b32629fca",
    documentUrl: "/api/media/63bf19da7a29897ba1621f7a6ed756cc28a5634b228f4019fa7e4d30fd299c64",
    documentType: "pdf",
    categoryId: "programming-data",
  },
  {
    id: "nptel-dsa-python",
    title: "Programming, Data Structures and Algorithms Using Python",
    issuer: "NPTEL",
    issueDate: "Jan–Mar 2026",
    credentialType: "Course Completion",
    credentialId: "NPTEL26CS79S45730470603188438",
    verificationUrl:
      "https://nptel.ac.in/noc/E_Certificate/NPTEL26CS79S45730470603188438",
    thumbnailUrl: "/api/media/80189ce140c782d52d0c0d298af46eef2b28c630cdd7da163b962b18d68a7cdf",
    documentUrl: "/api/media/3c23659aa4648fd8669cc7520d67bb1c6460d06e803e877a858d78fec3a47048",
    documentType: "pdf",
    categoryId: "programming-data",
  },
  {
    id: "hackerrank-sql-advanced",
    title: "SQL (Advanced)",
    issuer: "HackerRank",
    issueDate: "Jul 24, 2026",
    credentialType: "Certification",
    credentialId: "942751F51ED1",
    verificationUrl:
      "https://www.hackerrank.com/certificates/942751f51ed1",
    thumbnailUrl:
      "/api/media/947c064c601fa4fd6f8ca45071775825c81b5c5920b92bc127bb88b4b6df5bb3",
    documentUrl:
      "/api/media/38651bd5ddfc00d0b23b9de2c54250a74433c030ebedf4555b3bebe96f694c00",
    documentType: "pdf",
    categoryId: "programming-data",
  },
  {
    id: "cisco-python-essentials-1",
    title: "Python Essentials 1",
    issuer: "Cisco Networking Academy",
    issueDate: "Nov 15, 2025",
    credentialType: "Course Completion",
    verificationUrl:
      "https://www.credly.com/badges/b632a259-30b2-413a-a88d-218e4b7f222b",
    thumbnailUrl:
      "/api/media/a6b837ca3ad231495b6b06788886653fb6a1237fd2a2858c753ea57b7b58c584",
    documentUrl:
      "/api/media/e1fb7acebaf32d5b83d0b2adecc2746d59bbf9f88ed93a9a6fb0d288960bf208",
    documentType: "pdf",
    categoryId: "programming-data",
  },
  {
    id: "cisco-python-essentials-2",
    title: "Python Essentials 2",
    issuer: "Cisco Networking Academy",
    issueDate: "Nov 16, 2025",
    credentialType: "Course Completion",
    verificationUrl:
      "https://www.credly.com/badges/966695cc-a2b7-44b1-ab3c-92a047f919fb",
    thumbnailUrl:
      "/api/media/8f1bcd05f6ce1733d52ace913ba74d600690072ecf6467d4f1376ec844e75e9f",
    documentUrl:
      "/api/media/3e93eb455eace7bbc1279b6ed49796c8097c8fd9dee1115468b0c1aca23b1f1d",
    documentType: "pdf",
    categoryId: "programming-data",
  },

  // Academic & Extracurricular Milestones (3)
  {
    id: "acm-inceptum",
    title: "INCEPTUM – The Beginning of Innovation",
    issuer: "IARE / ACM",
    credentialType: "Participation",
    thumbnailUrl: "/api/media/f6aa34bfe9198b4ecee06b41be62a57e684e633f93fa10cafd02c6cbc19bf1b9",
    documentUrl: "/api/media/b49bbdd20aeb6d5acb1ed9f2e72a28d04af6de8883acb228c1d31e2db04b7f03",
    documentType: "pdf",
    categoryId: "academic-milestones",
  },
  {
    id: "acm-winter-coding-5",
    title: "Winter Coding Contest 5.0",
    issuer: "ACM Student Chapter, VNRVJIET",
    credentialType: "Participation",
    verificationUrl:
      "https://unstop.com/certificate-preview/a0e01070-6126-4b44-b01a-499a8d830408",
    thumbnailUrl: "/api/media/4efe86fa1a7b61e852565f42530f034eaa488de36c609666efb3027204b2423b",
    documentUrl: "/api/media/5ffe01e73d0b48a9a8426dcfcbfa96392519798cab117354a5e75ccbb5bf920b",
    documentType: "pdf",
    categoryId: "academic-milestones",
  },
  {
    id: "newvision-industrial-visit",
    title: "Industrial Visit  -  NewVision Software",
    issuer: "NewVision Software",
    issueDate: "May 7, 2025",
    credentialType: "Participation",
    thumbnailUrl:
      "/api/media/c9a4d7880a8dd878d189d58dd6e119caaab583ff99027274e1149b234aaf27ea",
    documentUrl:
      "/api/media/fab7bbde516134da756a6d338a842d963e1c6822647b08ba28c8e97927857eab",
    documentType: "pdf",
    categoryId: "academic-milestones",
  },
];
