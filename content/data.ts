export interface StatItem {
  id: string;
  value: string;
  numericValue?: number;
  suffix?: string;
  prefix?: string;
  targetText?: string;
  label: string;
  context?: string;
  partition: string;
}

export interface SkillNodeItem {
  name: string;
  role: string;
  description: string;
  connections: string[];
}

export interface SkillCategory {
  id: string;
  index: string;
  name: string;
  topic: string;
  summary: string;
  color: string;
  orbitRadius: number;
  items: SkillNodeItem[];
}

export interface RoleProgression {
  role: string;
  period: string;
  focus: string;
}

export interface DeliveredOutcome {
  id: string;
  category: string;
  projectTitle: string;
  organization: string;
  projectId: string;
  problem: string;
  solution: string;
  stack: string[];
  result: string;
  capabilities: string[];
  color: string;
  nodePosition: [number, number, number];
}

export interface DeliveredMetric {
  id: string;
  value: string;
  label: string;
  context: string;
  provenance: string;
}

export interface ArchitectureCapability {
  id: string;
  label: string;
  description: string;
  outcomeIds: string[];
}

export interface ProjectConnectionLink {
  id: string;
  from: string;
  to: string;
  protocol: string;
  summary: string;
  projectSlug: string;
}

export interface ProjectReference {
  slug: string;
  title: string;
}

export interface ExperienceItem {
  id: string;
  seq: number;
  partition: string;
  environmentTag: string;
  company: string;
  shortName: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  domains: string[];
  responsibilities: string[];
  contributions: string[];
  rolesHistory: RoleProgression[];
  stack: string[];
  projectRefs: ProjectReference[];
  color: string;
  nodePosition: [number, number, number];
}

export type DiagramMode = "linear" | "merge" | "pipeline" | "router";

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  lane?: "top" | "bottom" | "center";
  accent?: "cyan" | "violet" | "lime" | "amber";
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  organization: string;
  featured: boolean;
  partition: string;
  statusLabel: string;
  visibility: string;
  summary: string;
  problem: string;
  built: string;
  result: string;
  techStack: string[];
  diagram: {
    mode: DiagramMode;
    nodes: DiagramNode[];
    edges: DiagramEdge[];
  };
}

export interface NavSection {
  id: string;
  label: string;
  stage: string;
}

export const SITE_METADATA = {
  title: "Haneet Singh — Software Engineer | Python, Java, Kafka, Distributed Systems",
  description:
    "Portfolio of Haneet Singh, Software Engineer specializing in backend systems, distributed event-driven architectures, Python, FastAPI, Java, Spring Boot, Kafka, and RabbitMQ.",
  url: "https://haneet-portfolio.vercel.app",
  author: "Haneet Singh",
  jobTitle: "Software Engineer",
  location: "Mumbai, India",
  email: "haneets18@gmail.com",
  linkedinUrl: "https://linkedin.com/in/haneet-singh0",
  linkedinDisplay: "linkedin.com/in/haneet-singh0",
  githubUrl: "https://github.com/haneet000",
  githubDisplay: "github.com/haneet000",
  resumePath: "/haneet_fullstack_dev.pdf",
};

export const NAV_SECTIONS: NavSection[] = [
  { id: "hero", label: "Producer", stage: "01" },
  { id: "about", label: "Broker", stage: "02" },
  { id: "skills", label: "Topics", stage: "03" },
  { id: "experience", label: "Consumers", stage: "04" },
  { id: "projects", label: "Services", stage: "05" },
  { id: "contact", label: "Delivered", stage: "06" },
];

export const LOADER_CONTENT = {
  lines: [
    "> connecting to broker... OK",
    "> consumer group joined",
    "> partition assigned",
  ],
  clusterLabel: "event-stream://prod-cluster-01",
};

export const HERO_CONTENT = {
  name: "HANEET SINGH",
  subheadline:
    "Software Engineer — Backend, Distributed Systems & Event-Driven Architecture",
  tickerRoles: [
    "Python · FastAPI",
    "Java · Spring Boot",
    "Kafka · RabbitMQ",
    "MongoDB · PostgreSQL · Redis",
  ],
  primaryCta: "View my work",
  secondaryCta: "Download resume",
  statusText: "Currently @ Emiza Supply Chain Services · Mumbai",
  scrollHint: "scroll to consume stream",
  telemetry: {
    topic: "topic: haneet.stream",
    partition: "partition 3",
    status: "200 OK",
    seq: "seq: 01",
  },
};

export interface EngineeringPrinciple {
  index: string;
  title: string;
  description: string;
  tag: string;
}

export interface ArchitectureStageNode {
  id: "producer" | "broker" | "consumer" | "ack";
  step: string;
  title: string;
  subtitle: string;
  detail: string;
  accent: "cyan" | "violet" | "amber" | "lime";
}

export const ABOUT_CONTENT = {
  stageTag: "STAGE 02 // FROM CHAOS TO ORDER",
  heading: "The Architecture of Haneet",
  subheading:
    "Transitioning from fluid core computation into structured backend systems, resilient APIs, and ordered event pipelines.",
  bio: "I'm a Software Engineer with 3.5+ years of experience building scalable backend systems, REST APIs, microservices and event-driven architectures. I currently build warehouse and last-mile delivery platforms at Emiza. Before that I built AI-powered full stack applications at NeuVior and data platforms at Surepass Technologies.",
  coreStack: [
    "Python · FastAPI",
    "Java · Spring Boot",
    "PostgreSQL · MongoDB",
    "Kafka · RabbitMQ",
    "Redis · Docker",
    "REST APIs & Integrations",
  ],
  principles: [
    {
      index: "01",
      title: "Reliability",
      description:
        "Idempotency keys, transactional outbox patterns, and conflict-safe state transitions so retries never corrupt downstream records.",
      tag: "ZERO DOUBLE-STATE",
    },
    {
      index: "02",
      title: "Scalability",
      description:
        "Stateless services, async PostgreSQL/Celery job queues, Redis coordination, and partitioned event topics built for concurrent workloads.",
      tag: "DECOUPLED LANES",
    },
    {
      index: "03",
      title: "Observability",
      description:
        "Explicit acknowledgement boundaries, clear status contracts, and traceable request-to-event lifecycles across services.",
      tag: "TRACEABLE FLOW",
    },
    {
      index: "04",
      title: "Maintainability",
      description:
        "Predictable service boundaries, typed schemas, and clean modular codebases that engineering teams can extend safely.",
      tag: "CLEAN CONTRACTS",
    },
    {
      index: "05",
      title: "Performance",
      description:
        "Targeted database indexing, aggregation optimization, caching layers, and non-blocking execution paths.",
      tag: "LOW LATENCY",
    },
  ] satisfies EngineeringPrinciple[],
  architectureModel: {
    caption: "Event-Driven Flow Model",
    badge: "ILLUSTRATIVE MODEL · CONCEPTUAL FLOW",
    stages: [
      {
        id: "producer",
        step: "01",
        title: "Producer",
        subtitle: "API & Outbox Write",
        detail:
          "REST endpoints validate inputs, enforce idempotency keys, and persist domain state alongside an outbox record in a single unit of work.",
        accent: "cyan",
      },
      {
        id: "broker",
        step: "02",
        title: "Broker",
        subtitle: "Ordered Topic Partitions",
        detail:
          "Events route through RabbitMQ or Kafka partitions so related entity updates stay ordered while producers remain decoupled from downstream services.",
        accent: "violet",
      },
      {
        id: "consumer",
        step: "03",
        title: "Consumer",
        subtitle: "Idempotent Processing",
        detail:
          "Worker services consume messages safely across retries, applying optimistic concurrency or lease fencing before executing side effects.",
        accent: "amber",
      },
      {
        id: "ack",
        step: "04",
        title: "Acknowledgement",
        subtitle: "Confirmed Commit (ACK)",
        detail:
          "Delivery is acknowledged only after downstream state or target broker publication confirms—closing the reliability loop.",
        accent: "lime",
      },
    ] satisfies ArchitectureStageNode[],
  },
  stats: [
    {
      id: "experience",
      value: "3.5+",
      label: "years experience",
      context: "Backend & distributed systems (May 2023 – Present)",
      partition: "p0",
    },
    {
      id: "latency",
      value: "50%",
      label: "API latency reduction",
      context: "Surepass · FastAPI, Celery & Redis",
      partition: "p1",
    },
    {
      id: "records",
      value: "10K+",
      label: "records / day processed",
      context: "Surepass · Ingestion pipelines",
      partition: "p2",
    },
    {
      id: "architecture",
      value: "Outbox + ACK",
      label: "event delivery pattern",
      context: "Kafka, RabbitMQ, Redis & PostgreSQL",
      partition: "p3",
    },
  ] satisfies StatItem[],
};

export const SKILLS_CONTENT = {
  stageTag: "STAGE 03 // THE TECHNOLOGY CONSTELLATION",
  heading: "Connected Engineering Ecosystem",
  subheading:
    "Explore the five engineering domains and select any node to inspect how each technology connects across APIs, brokers, storage, and user interfaces.",
  categories: [
    {
      id: "backend",
      index: "01",
      name: "Backend Engineering",
      topic: "domain.backend",
      summary:
        "Stateless API services, domain modeling, ORM persistence, and concurrent request handling.",
      color: "#22D3EE",
      orbitRadius: 2.15,
      items: [
        {
          name: "Python",
          role: "Core Backend & Automation Language",
          description:
            "Primary language for REST APIs, data ingestion workflows, event forwarders, and AI service orchestration.",
          connections: ["FastAPI", "Flask", "Celery", "MongoDB"],
        },
        {
          name: "Java",
          role: "Enterprise Microservices Language",
          description:
            "Strongly typed service development for multi-tenant warehouse and fulfilment backend systems.",
          connections: ["Spring Boot", "Hibernate", "PostgreSQL", "Apache Kafka"],
        },
        {
          name: "FastAPI",
          role: "Async Python API Framework",
          description:
            "Typed REST endpoints, request validation, JWT/RBAC auth, and non-blocking I/O for backend services.",
          connections: ["Python", "Redis", "MongoDB", "Celery"],
        },
        {
          name: "Spring Boot",
          role: "Java Microservice Framework",
          description:
            "Modular REST services, transactional boundaries, and background job processing across warehouse domains.",
          connections: ["Java", "Hibernate", "PostgreSQL", "Apache Kafka"],
        },
        {
          name: "Node.js",
          role: "JavaScript Server Runtime",
          description:
            "Backend integration services and Express REST endpoints for courier quoting, booking, and event publishing.",
          connections: ["Express", "TypeScript", "MongoDB", "Apache Kafka"],
        },
        {
          name: "Flask",
          role: "Lightweight Python Web Framework",
          description:
            "Focused REST APIs with JWT authentication and role-based access control.",
          connections: ["Python", "Docker", "PostgreSQL"],
        },
        {
          name: "Django",
          role: "Batteries-Included Python Framework",
          description:
            "Structured backend web applications, relational schema management, and admin workflows.",
          connections: ["Python", "PostgreSQL", "Redis"],
        },
        {
          name: "Express",
          role: "Node.js HTTP Router",
          description:
            "Lightweight API routing and middleware pipelines for external partner integrations.",
          connections: ["Node.js", "MongoDB", "Apache Kafka"],
        },
        {
          name: "Hibernate",
          role: "JVM Object-Relational Mapping",
          description:
            "Entity mapping, optimistic locking, and database query execution in Spring Boot services.",
          connections: ["Java", "Spring Boot", "PostgreSQL"],
        },
      ],
    },
    {
      id: "data-storage",
      index: "02",
      name: "Data & Storage",
      topic: "domain.storage",
      summary:
        "Relational integrity, document indexing, in-memory coordination, and search engines.",
      color: "#F59E0B",
      orbitRadius: 2.95,
      items: [
        {
          name: "PostgreSQL",
          role: "Relational Database & Job Queues",
          description:
            "Relational data modeling, transactional outbox storage, query optimization, and SKIP LOCKED async job queues.",
          connections: ["Spring Boot", "Hibernate", "Apache Kafka"],
        },
        {
          name: "MongoDB",
          role: "Document Database",
          description:
            "Flexible domain storage, time-window overlap checks, partial unique indexes, aggregation pipelines, and outbox collections.",
          connections: ["FastAPI", "Node.js", "RabbitMQ", "Apache Kafka"],
        },
        {
          name: "Redis",
          role: "Caching, Locks & Coordination",
          description:
            "Distributed locking for conflict-safe bookings, low-latency response caching, and async worker brokering.",
          connections: ["FastAPI", "Celery", "Spring Boot"],
        },
        {
          name: "MySQL",
          role: "Relational SQL Store",
          description:
            "Structured relational tables, joins, and schema design for transactional web backends.",
          connections: ["Python", "Java", "Docker"],
        },
        {
          name: "Elasticsearch",
          role: "Distributed Search & Indexing",
          description:
            "Full-text indexing and fast structured search across enterprise records.",
          connections: ["FastAPI", "MongoDB", "Redis"],
        },
        {
          name: "SQLite",
          role: "Embedded Relational Storage",
          description:
            "Lightweight relational store used for structured SQL query routing in hybrid AI retrieval workflows.",
          connections: ["Python", "Text-to-SQL", "FastAPI"],
        },
      ],
    },
    {
      id: "distributed",
      index: "03",
      name: "Distributed Systems & Infra",
      topic: "domain.distributed",
      summary:
        "Ordered event streaming, reliable broker handoffs, worker queues, and containerized deployment.",
      color: "#A3E635",
      orbitRadius: 3.75,
      items: [
        {
          name: "Apache Kafka",
          role: "Distributed Event Streaming",
          description:
            "Ordered event topics, idempotent producers, and cross-service state synchronization.",
          connections: ["Spring Boot", "RabbitMQ", "PostgreSQL", "MongoDB"],
        },
        {
          name: "RabbitMQ",
          role: "Message Broker & Publisher Confirms",
          description:
            "Reliable queue routing with publisher confirms and single-active-consumer forwarding to Kafka.",
          connections: ["FastAPI", "MongoDB", "Apache Kafka"],
        },
        {
          name: "Celery",
          role: "Distributed Task Queue",
          description:
            "Asynchronous background execution, scheduled jobs, and decoupled data-ingestion workers.",
          connections: ["Python", "FastAPI", "Redis"],
        },
        {
          name: "Docker",
          role: "Containerization",
          description:
            "Reproducible service packaging across local environments and CI/CD deployment pipelines.",
          connections: ["FastAPI", "Spring Boot", "Kubernetes", "GitHub Actions"],
        },
        {
          name: "Kubernetes",
          role: "Container Orchestration",
          description:
            "Multi-pod microservice scheduling and coordinated single-active-consumer workloads.",
          connections: ["Docker", "RabbitMQ", "Apache Kafka"],
        },
        {
          name: "AWS (S3, ECR)",
          role: "Cloud Storage & Registry",
          description:
            "Object storage for operational uploads like proof-of-delivery assets and container image hosting.",
          connections: ["FastAPI", "Docker", "GitLab CI"],
        },
        {
          name: "GitHub Actions",
          role: "CI/CD Automation",
          description:
            "Automated build, lint, containerization, and deployment workflows on repository updates.",
          connections: ["Docker", "Next.js", "FastAPI"],
        },
        {
          name: "GitLab CI",
          role: "Pipeline Delivery",
          description:
            "Automated test and container build stages pushing verified images to cloud registries.",
          connections: ["Docker", "AWS (S3, ECR)", "Linux"],
        },
      ],
    },
    {
      id: "frontend",
      index: "04",
      name: "Frontend Engineering",
      topic: "domain.frontend",
      summary:
        "Type-safe web interfaces, server-rendered applications, and responsive UI systems.",
      color: "#8B5CF6",
      orbitRadius: 4.55,
      items: [
        {
          name: "React",
          role: "Component UI Library",
          description:
            "Modular interactive dashboards and state-driven enterprise web interfaces.",
          connections: ["Next.js", "TypeScript", "FastAPI"],
        },
        {
          name: "Next.js",
          role: "Full-Stack React Framework",
          description:
            "App Router architecture, SEO metadata, streaming interfaces, and production web optimization.",
          connections: ["React", "TypeScript", "Tailwind CSS"],
        },
        {
          name: "TypeScript",
          role: "Typed JavaScript",
          description:
            "Strict API contract modeling, component props, and compile-time safety across UI layers.",
          connections: ["React", "Next.js", "Node.js"],
        },
        {
          name: "JavaScript",
          role: "Web & Runtime Scripting",
          description:
            "Browser interactivity, asynchronous API consumption, and full-stack service logic.",
          connections: ["React", "Node.js", "TypeScript"],
        },
        {
          name: "Tailwind CSS",
          role: "Utility-First Styling",
          description:
            "Tokenized responsive layouts, dark design systems, and consistent spacing hierarchies.",
          connections: ["Next.js", "React"],
        },
        {
          name: "React Native",
          role: "Mobile Application UI",
          description:
            "Cross-platform mobile interfaces integrated with backend REST APIs.",
          connections: ["React", "TypeScript"],
        },
      ],
    },
    {
      id: "ai-data",
      index: "05",
      name: "AI & Data Engineering",
      topic: "domain.ai",
      summary:
        "Retrieval-augmented generation, vector search, intent routing, and automated data extraction.",
      color: "#38BDF8",
      orbitRadius: 5.3,
      items: [
        {
          name: "OpenAI API",
          role: "LLM Integration",
          description:
            "Structured prompt workflows and automated intelligence enrichment inside backend APIs.",
          connections: ["Python", "FastAPI", "RAG"],
        },
        {
          name: "Gemini",
          role: "Streaming LLM Reasoning",
          description:
            "Query intent classification and streaming cited responses across hybrid retrieval pipelines.",
          connections: ["FastAPI", "RAG", "ChromaDB", "SQLite"],
        },
        {
          name: "RAG",
          role: "Retrieval-Augmented Generation",
          description:
            "Grounding LLM responses in indexed enterprise documents with traceable citations.",
          connections: ["ChromaDB", "Vector DBs", "Gemini", "OpenAI API"],
        },
        {
          name: "Text-to-SQL",
          role: "Structured Query Generation",
          description:
            "Translating natural-language questions into deterministic SQL queries alongside document retrieval.",
          connections: ["SQLite", "Gemini", "FastAPI"],
        },
        {
          name: "ChromaDB",
          role: "Vector Embedding Store",
          description:
            "Semantic document indexing and similarity lookup for RAG query paths.",
          connections: ["RAG", "Gemini", "Python"],
        },
        {
          name: "Vector DBs",
          role: "Semantic Retrieval Infrastructure",
          description:
            "Embedding storage and nearest-neighbor retrieval powering AI knowledge workflows.",
          connections: ["ChromaDB", "RAG", "OpenAI API"],
        },
        {
          name: "OCR",
          role: "Document Extraction",
          description:
            "Automated text extraction from unstructured documents feeding ingestion pipelines.",
          connections: ["Python", "FastAPI"],
        },
      ],
    },
  ] satisfies SkillCategory[],
};

export const EXPERIENCE_CONTENT = {
  stageTag: "STAGE 04 // THE CONSUMER NETWORK",
  heading: "THE CONSUMER NETWORK",
  subheading:
    "Every system has a history. Every contribution becomes part of a larger architecture.",
  items: [
    {
      id: "emiza",
      seq: 3,
      partition: "consumer-03 // supply chain & dispatch",
      environmentTag: "DOMAIN // LOGISTICS & FULFILMENT",
      company: "Emiza Supply Chain Services Pvt. Ltd.",
      shortName: "Emiza",
      role: "Software Engineer",
      period: "Sep 2026 – Present",
      location: "Mumbai (On-site)",
      summary:
        "Engineering backend microservices, quick-commerce dispatch APIs, and transactional outbox pipelines across multi-tenant warehouse and last-mile delivery systems.",
      domains: [
        "Backend systems",
        "REST API engineering",
        "Microservices",
        "Event-driven integrations",
        "Database optimization",
        "Warehouse management systems",
        "Quick-commerce workflows",
        "Shipping integrations",
        "Last-mile delivery systems",
      ],
      responsibilities: [
        "Built 13 Quick Commerce vehicle and rider trip booking APIs (FastAPI, MongoDB, Redis) with distributed locks, time-window overlap checks, and partial unique indexes.",
        "Designed transactional outbox pipelines across MongoDB → RabbitMQ, MongoDB → Kafka, and PostgreSQL → Kafka for ordered, at-least-once event delivery.",
        "Implemented a single-active-consumer Python RabbitMQ → Kafka bridge acknowledging messages only after Kafka broker confirmation.",
        "Developed Java 17 / Spring Boot 3 warehouse microservices featuring an async PostgreSQL SKIP LOCKED job queue with leases and fencing.",
      ],
      contributions: [
        "Delivered conflict-safe Quick Commerce booking and 7-endpoint Delhivery LTL shipment workflows with idempotency keys and confirmed wallet debit safeguards.",
        "Unified courier LTL and vehicle booking event streams onto one ordered Kafka topic via idempotent producers.",
        "Reduced packaging scan time for a 5,000-line warehouse order from ~85 s to 1.8 s with async job queues and zero lost outbox events.",
      ],
      rolesHistory: [
        {
          role: "Software Engineer",
          period: "Sep 2026 – Present",
          focus:
            "Quick Commerce Dispatch APIs, Broker Event Bridges & 10-Service Warehouse Platform",
        },
      ],
      stack: [
        "Python",
        "FastAPI",
        "Java 17",
        "Spring Boot 3",
        "Apache Kafka",
        "RabbitMQ",
        "MongoDB",
        "PostgreSQL",
        "Redis",
        "Node.js",
        "Express",
        "Hibernate",
        "AWS S3",
      ],
      projectRefs: [
        {
          slug: "quick-commerce-trip-booking",
          title: "Quick Commerce Vehicle Trip Booking System",
        },
        {
          slug: "atlas-shippigo-forwarder",
          title: "Atlas ↔ Shippigo Courier Integration & Event Forwarder",
        },
        {
          slug: "atlas-warehouse-platform",
          title: "Atlas Warehouse & Fulfilment Platform",
        },
      ],
      color: "#A3E635",
      nodePosition: [-2.85, 0.65, 0.85],
    },
    {
      id: "neuvior",
      seq: 2,
      partition: "consumer-02 // web & async pipelines",
      environmentTag: "DOMAIN // FULL STACK & DATA PIPELINES",
      company: "NeuVior",
      shortName: "NeuVior",
      role: "Software Engineer – Full Stack",
      period: "Nov 2025 – Sep 2026",
      location: "Remote",
      summary:
        "Built full stack web applications combining FastAPI backend services, modular React and Next.js interfaces, distributed Celery/Redis pipelines, and containerized CI/CD releases.",
      domains: [
        "Backend systems",
        "REST API engineering",
        "Microservices",
        "Event-driven integrations",
        "Database optimization",
      ],
      responsibilities: [
        "Designed and developed scalable backend APIs using FastAPI with JWT-based authentication and role-based access control (RBAC).",
        "Built modular frontend architecture in React and Next.js with reusable components and structured API integration layers.",
        "Implemented distributed asynchronous data pipelines leveraging Celery and Redis to improve processing scalability.",
        "Optimized database indexing and query strategies for high-concurrency workloads while managing Dockerized CI/CD releases.",
      ],
      contributions: [
        "Delivered FastAPI and React/Next.js application stacks with enforced JWT/RBAC authorization boundaries.",
        "Scaled asynchronous data workflows using Celery workers, Redis brokering, and targeted database index tuning.",
        "Managed containerized Docker deployments and automated CI/CD release workflows.",
      ],
      rolesHistory: [
        {
          role: "Software Engineer – Full Stack",
          period: "Nov 2025 – Sep 2026",
          focus:
            "FastAPI + React/Next.js Systems, Celery/Redis Pipelines, Query Optimization & Docker CI/CD",
        },
      ],
      stack: [
        "Python",
        "FastAPI",
        "Flask",
        "React",
        "Next.js",
        "Celery",
        "Redis",
        "PostgreSQL",
        "Docker",
        "JWT",
        "RBAC",
        "GitHub Actions",
      ],
      projectRefs: [],
      color: "#22D3EE",
      nodePosition: [2.85, 0.6, -0.3],
    },
    {
      id: "surepass",
      seq: 1,
      partition: "consumer-01 // registry & ingestion",
      environmentTag: "DOMAIN // FINTECH & DATA INGESTION",
      company: "Surepass Technologies Pvt. Ltd.",
      shortName: "Surepass",
      role: "Software Engineer",
      period: "May 2023 – Nov 2025",
      location: "New Delhi",
      summary:
        "Progressed from Associate Software Engineer to Software Engineer architecting the SureReach full stack enterprise platform, high-volume ingestion pipelines, and low-latency FastAPI/Celery/Redis microservices.",
      domains: [
        "Backend systems",
        "REST API engineering",
        "Microservices",
        "Database optimization",
      ],
      responsibilities: [
        "Led architecture of the SureReach full stack platform spanning FastAPI backend microservices, Chrome Extension ingestion, and React dashboards.",
        "Developed RESTful APIs using FastAPI and MongoDB and built ingestion pipelines processing 10K+ records daily across registry workflows (MCA, GST, DIN, LinkedIn APIs).",
        "Implemented structured API contracts with OpenAPI, secured endpoints with JWT authentication, and built backend validation pipelines.",
        "Managed Docker-based microservices and version-controlled deployments across Agile engineering cycles.",
      ],
      contributions: [
        "Reduced API latency by 50% across distributed backend services using FastAPI, Celery, and Redis caching.",
        "Improved automation accuracy by 80% and reduced manual data-extraction effort by 80% across enterprise data pipelines.",
        "Engineered scalable ingestion and MongoDB indexing/aggregation workflows sustaining 10K+ records daily.",
        "Represented Surepass Technologies at Global Fintech Fest (GFF).",
      ],
      rolesHistory: [
        {
          role: "Software Engineer",
          period: "May 2024 – Nov 2025",
          focus:
            "SureReach Full Stack Architecture · FastAPI, Celery, Redis, OpenAPI, JWT & React",
        },
        {
          role: "Associate Software Engineer",
          period: "May 2023 – Apr 2024",
          focus:
            "RESTful APIs, MongoDB Ingestion Pipelines (10K+ records/day) & Docker Microservices",
        },
      ],
      stack: [
        "Python",
        "FastAPI",
        "Celery",
        "Redis",
        "MongoDB",
        "React",
        "Docker",
        "OpenAPI",
        "JWT",
        "Chrome Extension",
      ],
      projectRefs: [
        {
          slug: "surereach-enterprise",
          title: "SureReach Enterprise Platform",
        },
      ],
      color: "#8B5CF6",
      nodePosition: [0.0, -1.0, 1.05],
    },
  ] satisfies ExperienceItem[],
};

export const PROJECTS_CONTENT = {
  stageTag: "STAGE 05 // SERVICES",
  heading: "Production Systems & Architecture",
  subheading:
    "Click any service monolith to inspect the full problem statement, architecture flow, and measured outcome.",
  items: [
    {
      id: "quick-commerce-trip-booking",
      slug: "quick-commerce-trip-booking",
      title: "Quick Commerce Vehicle Trip Booking System",
      organization: "Emiza",
      featured: true,
      partition: "svc-01 · partition 0",
      statusLabel: "200 OK · OUTBOX ACTIVE",
      visibility: "Private / company project",
      summary:
        "Conflict-safe B2B vehicle and rider booking service with 13 APIs, Redis distributed locks, MongoDB overlap checks, and ordered outbox delivery.",
      problem:
        "Quick commerce B2B dispatches require concurrent rider and vehicle allocation across internal ops and rider mobile apps without double-booking, missed state updates, or orphaned events.",
      built:
        "Vehicle and rider booking for B2B orders, with 13 internal and rider-app APIs (create, status lookup, cancel, trip events, proof-of-delivery upload). Double-booking prevented with Redis locks, a MongoDB time-window overlap check and unique partial indexes. Trip events go out through a transactional outbox to RabbitMQ with publisher confirms. Includes hourly appointment reminders and a vehicle master module.",
      result:
        "Idempotent, conflict-safe bookings with ordered, at-least-once status events delivered to Kafka.",
      techStack: [
        "Python",
        "FastAPI",
        "MongoDB",
        "Redis",
        "RabbitMQ",
        "AWS S3",
      ],
      diagram: {
        mode: "linear",
        nodes: [
          { id: "api", label: "Booking API", sublabel: "13 endpoints", accent: "cyan" },
          { id: "mongo", label: "MongoDB", sublabel: "booking + outbox", accent: "violet" },
          { id: "rmq", label: "RabbitMQ", sublabel: "publisher confirms", accent: "amber" },
          { id: "fwd", label: "Forwarder", sublabel: "single consumer", accent: "cyan" },
          { id: "kafka", label: "Kafka", sublabel: "ordered topic", accent: "lime" },
          { id: "atlas", label: "Atlas", sublabel: "downstream sync", accent: "lime" },
        ],
        edges: [
          { from: "api", to: "mongo" },
          { from: "mongo", to: "rmq" },
          { from: "rmq", to: "fwd" },
          { from: "fwd", to: "kafka" },
          { from: "kafka", to: "atlas" },
        ],
      },
    },
    {
      id: "atlas-shippigo-forwarder",
      slug: "atlas-shippigo-forwarder",
      title: "Atlas ↔ Shippigo Courier Integration & Event Forwarder",
      organization: "Emiza",
      featured: true,
      partition: "svc-02 · partition 1",
      statusLabel: "ACK · SINGLE ACTIVE CONSUMER",
      visibility: "Private / company project",
      summary:
        "7-endpoint LTL shipment integration with atomic wallet debit safeguards and a RabbitMQ-to-Kafka bridge unifying courier and vehicle events.",
      problem:
        "Courier LTL integrations and vehicle booking streams ran on separate brokers and services, creating risks of duplicate shipment bookings, premature wallet debits, and fragmented downstream state.",
      built:
        "7-endpoint REST API to quote, book, track and cancel Delhivery LTL shipments, with hashed API keys, idempotency keys and wallet debit only after a booking is confirmed. MongoDB outbox + idempotent Kafka producer. A Python RabbitMQ → Kafka forwarder brings vehicle booking events onto the same topic.",
      result:
        "One ordered event stream for courier and vehicle bookings, with no duplicate bookings or double charges.",
      techStack: [
        "Python",
        "Node.js",
        "Express",
        "Kafka",
        "RabbitMQ",
        "MongoDB",
      ],
      diagram: {
        mode: "merge",
        nodes: [
          { id: "shippigo", label: "Shippigo", sublabel: "Delhivery LTL + outbox", lane: "top", accent: "cyan" },
          { id: "rider", label: "Rider / RMQ", sublabel: "Python forwarder", lane: "bottom", accent: "violet" },
          { id: "kafka", label: "Unified Kafka Topic", sublabel: "idempotent + ordered", lane: "center", accent: "amber" },
          { id: "atlas", label: "Atlas Consumer", sublabel: "ACK on commit", lane: "center", accent: "lime" },
        ],
        edges: [
          { from: "shippigo", to: "kafka" },
          { from: "rider", to: "kafka" },
          { from: "kafka", to: "atlas" },
        ],
      },
    },
    {
      id: "atlas-warehouse-platform",
      slug: "atlas-warehouse-platform",
      title: "Atlas Warehouse & Fulfilment Platform",
      organization: "Emiza",
      featured: true,
      partition: "svc-03 · partition 2",
      statusLabel: "85s → 1.8s · ZERO LOST EVENTS",
      visibility: "Private / company project",
      summary:
        "10-service Spring Boot 3 warehouse platform featuring an async PostgreSQL SKIP LOCKED job queue and transactional outbox to Kafka.",
      problem:
        "High-volume multi-tenant orders (~5,000 lines) stalled synchronous packaging scans for ~85 seconds and suffered data-integrity edge cases across warehouse stages.",
      built:
        "Multi-tenant, event-driven warehouse platform of 10 Spring Boot microservices. Built async packaging APIs on a PostgreSQL job queue (SKIP LOCKED, leases, fencing) plus a transactional outbox to Kafka, and fixed data-integrity defects.",
      result:
        "Packaging scan for a 5,000-line order reduced from ~85 s to 1.8 s, with no lost events.",
      techStack: [
        "Java 17",
        "Spring Boot 3",
        "Kafka",
        "PostgreSQL",
        "Hibernate",
        "Redis",
      ],
      diagram: {
        mode: "pipeline",
        nodes: [
          { id: "inbound", label: "Inbound", sublabel: "ASN & dock", accent: "cyan" },
          { id: "inventory", label: "Inventory", sublabel: "ledger sync", accent: "cyan" },
          { id: "picking", label: "Picking", sublabel: "wave tasks", accent: "violet" },
          { id: "packaging", label: "Packaging", sublabel: "SKIP LOCKED queue", accent: "lime" },
          { id: "manifest", label: "Manifest", sublabel: "outbox → Kafka", accent: "amber" },
          { id: "dispatch", label: "Dispatch", sublabel: "carrier handoff", accent: "lime" },
        ],
        edges: [
          { from: "inbound", to: "inventory" },
          { from: "inventory", to: "picking" },
          { from: "picking", to: "packaging" },
          { from: "packaging", to: "manifest" },
          { from: "manifest", to: "dispatch" },
        ],
      },
    },
    {
      id: "surereach-enterprise",
      slug: "surereach-enterprise",
      title: "SureReach Enterprise Platform",
      organization: "Surepass",
      featured: false,
      partition: "svc-04 · partition 3",
      statusLabel: "-50% LATENCY · 10K+/DAY",
      visibility: "Private / company project",
      summary:
        "Company-intelligence automation platform optimised across FastAPI, Celery, Redis, and MongoDB aggregation pipelines.",
      problem:
        "Enterprise intelligence enrichment workflows needed lower API response times and higher daily throughput across external registries.",
      built:
        "Company-intelligence automation platform built with FastAPI, Celery task workers, Redis caching/brokering, MongoDB indexing and aggregation pipelines, and a React interface.",
      result: "50% latency reduction, 10K+ records/day.",
      techStack: [
        "Python",
        "FastAPI",
        "Celery",
        "Redis",
        "MongoDB",
        "React",
        "Docker",
      ],
      diagram: {
        mode: "linear",
        nodes: [
          { id: "react", label: "React UI", sublabel: "workspace", accent: "cyan" },
          { id: "fastapi", label: "FastAPI", sublabel: "-50% latency", accent: "violet" },
          { id: "celery", label: "Celery + Redis", sublabel: "async workers", accent: "amber" },
          { id: "mongo", label: "MongoDB", sublabel: "10K+ records/day", accent: "lime" },
        ],
        edges: [
          { from: "react", to: "fastapi" },
          { from: "fastapi", to: "celery" },
          { from: "celery", to: "mongo" },
        ],
      },
    },
    {
      id: "dual-mode-agentic-rag",
      slug: "dual-mode-agentic-rag",
      title: "Dual-Mode Agentic RAG Chatbot",
      organization: "Personal / AI Systems",
      featured: false,
      partition: "svc-05 · partition 4",
      statusLabel: "STREAMING · RAG + TEXT-TO-SQL",
      visibility: "Private / company project",
      summary:
        "Hybrid AI assistant with an intent router classifying queries into RAG, SQL, BOTH, or FALLBACK with streamed cited responses.",
      problem:
        "Single-pipeline RAG systems fail on exact relational aggregations, while pure Text-to-SQL cannot answer unstructured policy or knowledge queries.",
      built:
        "Intent router classifies each query as RAG, SQL, BOTH or FALLBACK; streaming answers with citations backed by Gemini, ChromaDB, SQLite, FastAPI, and Next.js.",
      result:
        "Unified conversational retrieval across vector documents and relational SQL tables with real-time streamed citations.",
      techStack: [
        "Python",
        "FastAPI",
        "Gemini",
        "ChromaDB",
        "SQLite",
        "Next.js",
      ],
      diagram: {
        mode: "router",
        nodes: [
          { id: "query", label: "User Query", sublabel: "Next.js stream", lane: "center", accent: "cyan" },
          { id: "router", label: "Intent Router", sublabel: "RAG | SQL | BOTH | FALLBACK", lane: "center", accent: "violet" },
          { id: "rag", label: "ChromaDB", sublabel: "vector retrieval", lane: "top", accent: "amber" },
          { id: "sql", label: "SQLite", sublabel: "Text-to-SQL", lane: "bottom", accent: "amber" },
          { id: "gemini", label: "Gemini Stream", sublabel: "cited response", lane: "center", accent: "lime" },
        ],
        edges: [
          { from: "query", to: "router" },
          { from: "router", to: "rag" },
          { from: "router", to: "sql" },
          { from: "rag", to: "gemini" },
          { from: "sql", to: "gemini" },
        ],
      },
    },
  ] satisfies ProjectItem[],
};

export const DELIVERED_CONTENT = {
  stageTag: "STAGE 06 // DELIVERED",
  heading: "ENGINEERING IMPACT",
  subheading:
    "Systems are defined by what they deliver. Architecture becomes meaningful when it solves real engineering problems.",
  overviewNote:
    "All six stages converge here: verified backend services, broker pipelines, warehouse systems, and intelligence workflows across Emiza, NeuVior, and Surepass.",
  outcomes: [
    {
      id: "quick-commerce",
      category: "Quick Commerce",
      projectTitle: "Quick Commerce Vehicle Trip Booking System",
      organization: "Emiza",
      projectId: "quick-commerce-trip-booking",
      problem:
        "Concurrent B2B dispatches across internal ops and rider mobile apps risked double-booking, missed state updates, and orphaned events.",
      solution:
        "Built 13 FastAPI endpoints backed by Redis distributed locks, MongoDB time-window overlap checks, partial unique indexes, AWS S3 POD upload, and transactional outbox publishing to RabbitMQ.",
      stack: ["Python", "FastAPI", "MongoDB", "Redis", "RabbitMQ", "AWS S3"],
      result:
        "Idempotent, conflict-safe bookings with ordered, at-least-once status events delivered to Kafka.",
      capabilities: [
        "rest-api",
        "distributed-locking",
        "outbox",
        "event-driven",
        "fault-handling",
      ],
      color: "#A3E635",
      nodePosition: [-2.55, 0.58, 0.4],
    },
    {
      id: "event-driven",
      category: "Event-driven Architecture",
      projectTitle: "Atlas ↔ Shippigo Event Bridge",
      organization: "Emiza",
      projectId: "atlas-shippigo-forwarder",
      problem:
        "Courier LTL integrations and vehicle booking streams ran on separate brokers (RabbitMQ and Kafka), risking fragmented downstream state.",
      solution:
        "Implemented a MongoDB outbox + idempotent Kafka producer alongside a Python RabbitMQ → Kafka forwarder running as a single active consumer across pods that ACKs only after Kafka confirmation.",
      stack: ["Python", "Apache Kafka", "RabbitMQ", "MongoDB"],
      result:
        "One unified, ordered Kafka event stream for courier and vehicle bookings without duplicate processing across pods.",
      capabilities: [
        "event-driven",
        "outbox",
        "idempotency",
        "fault-handling",
        "microservices",
      ],
      color: "#22D3EE",
      nodePosition: [0.0, 0.95, -0.3],
    },
    {
      id: "courier-integrations",
      category: "Courier Integrations",
      projectTitle: "Shippigo Delhivery LTL Shipment Integration",
      organization: "Emiza",
      projectId: "atlas-shippigo-forwarder",
      problem:
        "Carrier quote, booking, tracking, and cancellation endpoints needed strong safeguards against duplicate requests and premature wallet charges.",
      solution:
        "Developed a 7-endpoint Node.js / Express REST API using hashed API keys, request idempotency keys, and wallet debit triggered strictly after carrier booking confirmation.",
      stack: ["Node.js", "Express", "MongoDB", "Apache Kafka"],
      result:
        "Consistent LTL shipment state across carrier and ledger boundaries without duplicate bookings or double charges.",
      capabilities: [
        "courier-integrations",
        "rest-api",
        "idempotency",
        "fault-handling",
      ],
      color: "#8B5CF6",
      nodePosition: [2.55, 0.58, 0.4],
    },
    {
      id: "warehouse-management",
      category: "Warehouse Management",
      projectTitle: "Atlas Warehouse & Fulfilment Platform",
      organization: "Emiza",
      projectId: "atlas-warehouse-platform",
      problem:
        "Synchronous packaging scans on multi-tenant ~5,000-line orders stalled for ~85 seconds while concurrent warehouse stages exposed data-integrity edge cases.",
      solution:
        "Built async packaging APIs across a 10-service Java 17 / Spring Boot 3 platform using a PostgreSQL SKIP LOCKED job queue (leases + fencing), transactional outbox to Kafka, and integrity fixes.",
      stack: [
        "Java 17",
        "Spring Boot 3",
        "PostgreSQL",
        "Hibernate",
        "Apache Kafka",
        "Redis",
      ],
      result:
        "Packaging scan for a 5,000-line order reduced from ~85 s to 1.8 s with zero lost outbox events.",
      capabilities: [
        "microservices",
        "warehouse-workflows",
        "async-processing",
        "db-optimization",
        "outbox",
        "fault-handling",
      ],
      color: "#A3E635",
      nodePosition: [2.45, -0.62, 0.55],
    },
    {
      id: "backend-infrastructure",
      category: "Backend Infrastructure",
      projectTitle: "SureReach Enterprise Automation Platform",
      organization: "Surepass Technologies",
      projectId: "surereach-enterprise",
      problem:
        "Enterprise intelligence enrichment workflows needed faster API response times, standardized API documentation, and reliable background execution.",
      solution:
        "Led backend architecture pairing FastAPI microservices with Celery workers, Redis caching/brokering, OpenAPI endpoint contracts, JWT/RBAC security patterns, and React dashboards.",
      stack: ["Python", "FastAPI", "Celery", "Redis", "MongoDB", "React", "Docker"],
      result:
        "Documented 50% API latency reduction and 80% improvement in automation accuracy through backend validation mechanisms.",
      capabilities: [
        "microservices",
        "rest-api",
        "async-processing",
        "db-optimization",
      ],
      color: "#22D3EE",
      nodePosition: [0.0, -0.95, 0.75],
    },
    {
      id: "data-processing",
      category: "Data Processing",
      projectTitle: "Ingestion Pipelines & Hybrid RAG Routing",
      organization: "Surepass & AI Systems",
      projectId: "dual-mode-agentic-rag",
      problem:
        "High-volume external registry workflows required automated ingestion pipelines, while hybrid AI assistants needed both vector retrieval and exact SQL aggregation.",
      solution:
        "Built FastAPI + MongoDB indexing and aggregation ingestion workflows (MCA, GST, DIN, LinkedIn APIs) alongside an intent-routed Gemini + ChromaDB + SQLite RAG/Text-to-SQL service.",
      stack: ["Python", "FastAPI", "MongoDB", "Gemini", "ChromaDB", "SQLite", "Next.js"],
      result:
        "10K+ records/day ingestion pipelines reducing manual effort by 80% (Surepass); unified streamed citations across vector and SQL data stores (AI RAG).",
      capabilities: [
        "async-processing",
        "db-optimization",
        "rest-api",
      ],
      color: "#8B5CF6",
      nodePosition: [-2.45, -0.62, 0.55],
    },
  ] satisfies DeliveredOutcome[],
  quantifiedImpact: [
    {
      id: "scan-time",
      value: "~85s → 1.8s",
      label: "5,000-line packaging scan",
      context: "Emiza Atlas · Async PostgreSQL SKIP LOCKED job queue",
      provenance: "Documented System Benchmark",
    },
    {
      id: "api-latency",
      value: "-50%",
      label: "API response latency",
      context: "Surepass SureReach · FastAPI, Celery & Redis caching",
      provenance: "Self-Reported · Resume & Record",
    },
    {
      id: "daily-records",
      value: "10K+ / day",
      label: "Ingestion record throughput",
      context: "Surepass · FastAPI & MongoDB registry pipelines",
      provenance: "Self-Reported · Resume Record",
    },
    {
      id: "automation-gain",
      value: "80%",
      label: "Accuracy gain & effort saved",
      context: "Surepass · Backend validation & workflow automation",
      provenance: "Self-Reported · Resume Record",
    },
  ] satisfies DeliveredMetric[],
  capabilities: [
    {
      id: "microservices",
      label: "Microservices architecture",
      description: "Multi-service Spring Boot 3 and FastAPI backend topologies.",
      outcomeIds: ["event-driven", "warehouse-management", "backend-infrastructure"],
    },
    {
      id: "event-driven",
      label: "Event-driven communication",
      description: "RabbitMQ publisher confirms feeding ordered Kafka consumer topics.",
      outcomeIds: ["quick-commerce", "event-driven"],
    },
    {
      id: "outbox",
      label: "Transactional outbox patterns",
      description: "Atomic database write + outbox relay across MongoDB and PostgreSQL.",
      outcomeIds: ["quick-commerce", "event-driven", "warehouse-management"],
    },
    {
      id: "idempotency",
      label: "Idempotent event processing",
      description: "Request idempotency keys, single active consumer, and ACK on commit.",
      outcomeIds: ["event-driven", "courier-integrations"],
    },
    {
      id: "db-optimization",
      label: "Database optimization",
      description: "MongoDB unique partial indexes, aggregation tuning, and SQL query indexing.",
      outcomeIds: ["warehouse-management", "backend-infrastructure", "data-processing"],
    },
    {
      id: "distributed-locking",
      label: "Distributed locking",
      description: "Redis distributed locks and time-window overlap checks preventing double-booking.",
      outcomeIds: ["quick-commerce"],
    },
    {
      id: "async-processing",
      label: "Asynchronous processing",
      description: "Celery task queues, Redis brokering, and PostgreSQL SKIP LOCKED leases.",
      outcomeIds: ["warehouse-management", "backend-infrastructure", "data-processing"],
    },
    {
      id: "rest-api",
      label: "REST API design",
      description: "Typed FastAPI & Express contracts with OpenAPI docs, JWT, and hashed API keys.",
      outcomeIds: ["quick-commerce", "courier-integrations", "backend-infrastructure", "data-processing"],
    },
    {
      id: "warehouse-workflows",
      label: "Warehouse workflows",
      description: "Inbound ASN, inventory ledger, picking waves, packaging, manifest, and dispatch.",
      outcomeIds: ["warehouse-management"],
    },
    {
      id: "courier-integrations",
      label: "Courier integrations",
      description: "Delhivery LTL shipment quoting, booking, tracking, cancellation, and billing guards.",
      outcomeIds: ["courier-integrations"],
    },
    {
      id: "fault-handling",
      label: "Fault handling & reliability",
      description: "Fencing leases, confirm-before-ACK bridging, and confirmed wallet debit safeguards.",
      outcomeIds: ["quick-commerce", "event-driven", "courier-integrations", "warehouse-management"],
    },
  ] satisfies ArchitectureCapability[],
  connections: [
    {
      id: "qc-to-shippigo",
      from: "Quick Commerce",
      to: "Shippigo",
      protocol: "MongoDB Outbox → RabbitMQ → Python Forwarder",
      summary: "Rider and vehicle booking events stream into the shared dispatch forwarder with confirm-after-ACK semantics.",
      projectSlug: "quick-commerce-trip-booking",
    },
    {
      id: "shippigo-to-atlas",
      from: "Shippigo",
      to: "Atlas",
      protocol: "Unified Ordered Kafka Topic",
      summary: "Courier LTL and vehicle booking events merge onto one ordered Kafka stream consumed by Atlas warehouse services.",
      projectSlug: "atlas-shippigo-forwarder",
    },
    {
      id: "atlas-wms",
      from: "Atlas",
      to: "Warehouse & Fulfilment",
      protocol: "PostgreSQL SKIP LOCKED + Outbox → Kafka",
      summary: "Async packaging workers process 5,000-line orders reliably while publishing manifest and dispatch events.",
      projectSlug: "atlas-warehouse-platform",
    },
    {
      id: "surereach-foundation",
      from: "SureReach",
      to: "Distributed Backend Baseline",
      protocol: "FastAPI + Celery + Redis + MongoDB",
      summary: "Early high-throughput ingestion and caching architecture carrying forward into multi-broker backend systems.",
      projectSlug: "surereach-enterprise",
    },
  ] satisfies ProjectConnectionLink[],
  closingStatement:
    "From architecture to execution. From individual services to connected systems. Engineering is measured by what gets delivered.",
};

export const CONTACT_CONTENT = {
  stageTag: "STAGE 06 // DELIVERED",
  ackBadge: "ACK ✓",
  heading: "Let's build something reliable.",
  subheading:
    "Send a message packet into the stream — whether it's a distributed backend role, architecture collaboration, or systems engineering chat.",
  email: "haneets18@gmail.com",
  linkedinDisplay: "linkedin.com/in/haneet-singh0",
  linkedinUrl: "https://linkedin.com/in/haneet-singh0",
  githubDisplay: "github.com/haneet000",
  githubUrl: "https://github.com/haneet000",
  location: "Mumbai, India",
  footerAvailability: "Open to remote, hybrid and on-site roles",
};
