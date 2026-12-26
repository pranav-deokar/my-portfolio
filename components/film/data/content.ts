/**
 * Verified content only. Every figure below comes from the owner's resume data,
 * the project READMEs, or the research evaluation already published on the
 * previous portfolio build. Nothing here is estimated or invented.
 */

export const identity = {
  name: 'Pranav Deokar',
  fullName: 'Pranav Balasaheb Deokar',
  role: 'AI & software engineer',
  line: 'LLM evaluation · agentic systems · data pipelines',
  email: 'pranavdeokar6@gmail.com',
  github: 'https://github.com/pranav-deokar',
  /** Portrait shown in the photo frame on the desk. Replace this one file to update it. */
  photo: '/portrait.jpg' as string, // replace the file, or set '' for an empty frame
  linkedin: 'https://www.linkedin.com/in/pranav-deokar',
};

export const chapters = [
  { id: 'home', label: 'Opening' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'work', label: 'Work' },
  { id: 'research', label: 'Research' },
  { id: 'journey', label: 'Journey' },
  { id: 'stack', label: 'Stack' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'code', label: 'Code' },
  { id: 'contact', label: 'Contact' },
] as const;

export const capabilities = [
  { n: '01', title: 'Evaluation', text: 'Benchmarks and verifiers for coding agents, tested against the reward hacks that inflate scores.', tags: 'Verifier design · Reward-hack audits · Statistical testing · SFT and RL data export', proof: 'Nexus' },
  { n: '02', title: 'Agents & RAG', text: 'Tool-calling agents that ask for missing details, search a user’s own documents and stop at a call budget.', tags: 'Gemini API · Tool calling · RAG · pgvector', proof: 'FinPilot AI' },
  { n: '03', title: 'Data', text: 'Incremental pipelines with checks that halt a run instead of passing bad records downstream.', tags: 'SQL · PySpark · Delta Lake · Azure Data Factory', proof: 'Celebal Technologies' },
  { n: '04', title: 'Software', text: 'Full-stack products with authentication, typed APIs and input validation.', tags: 'Next.js · TypeScript · FastAPI · Supabase', proof: 'FinPilot AI · Nexus' },
  { n: '05', title: 'Applied ML', text: 'Classical models and computer vision, wired to real sensors and cameras.', tags: 'scikit-learn · YOLO11n · TensorFlow Lite · FastAPI', proof: 'AquaSweep · Transformer fault prediction' },
] as const;

export const aquaLayers = [
  { id: 'perception', n: '01', title: 'Perception', body: 'Camera frames plus GPS, IMU and ultrasonic sensing.' },
  { id: 'edge', n: '02', title: 'Edge inference', body: 'Quantized YOLO11n (INT8) on a Raspberry Pi. 75 ms per frame.' },
  { id: 'control', n: '03', title: 'Control', body: 'ESP32 receives target commands over UART and drives the motors.' },
  { id: 'collection', n: '04', title: 'Collection', body: 'An inclined conveyor lifts detected waste out of the water.' },
  { id: 'command', n: '05', title: 'Command', body: 'Android app (Kotlin, Jetpack Compose) with manual and autonomous modes, and a cloud dashboard.' },
  { id: 'power', n: '06', title: 'Power', body: 'Solar-powered catamaran hull.' },
] as const;

export const finSteps = [
  { n: '01', t: 'Query', d: 'The user asks in natural language. Profile and chat history are loaded.' },
  { n: '02', t: 'Retrieve', d: 'Uploaded documents are chunked at 1,200 characters with 200 overlap. Top five matches above a 0.65 similarity threshold are returned.' },
  { n: '03', t: 'Select tools', d: 'Gemini chooses from 10 tools. A turn is limited to five tool calls.' },
  { n: '04', t: 'Respond', d: 'A grounded answer is returned and the financial memory is updated.' },
] as const;

export const gridFeatures = ['temperature', 'voltage', 'current', 'load_percentage', 'voltage_deviation', 'temp_risk'] as const;
export const gridPipeline = [
  { t: 'Sensors', d: 'DS18B20 temperature · ZMPT101B voltage · ACS712 current' },
  { t: 'ESP32', d: 'Reads the sensors and posts readings to the backend' },
  { t: 'FastAPI', d: 'Ingests readings and applies rule-based fault thresholds' },
  { t: 'Decision tree', d: 'scikit-learn classifier on six features (max depth 10)' },
  { t: 'Dashboard', d: 'React interface with history and fault explanations' },
] as const;

export const nexusSteps = [
  { t: 'Generate', d: 'Seeded, deterministic tasks from 7 families at 5 difficulty levels. A reference solution sets the answers.' },
  { t: 'Admit', d: 'Kept only if the reference passes, an empty workspace fails and every non-equivalent mutant is rejected.' },
  { t: 'Audit', d: 'Seven reward-hack probes run against three verifier levels: naive, self-judging and hardened.' },
  { t: 'Analyse', d: 'Agent results get Wilson intervals, exact McNemar tests and an item-response ability fit.' },
  { t: 'Export', d: 'Verified runs become SFT, preference-pair and RL-rollout datasets.' },
] as const;

export const projects = [
  {
    id: 'nexus',
    index: '01',
    title: 'Nexus',
    kind: 'LLM evaluation · Verifier hardening',
    year: '2026',
    lead: 'Evaluation infrastructure for coding agents. It checks whether a benchmark’s verifier can be fooled before the score is trusted.',
    stack: ['Node.js', 'Python', 'SQLite', 'OpenRouter', 'Three.js'],
    note: 'Reference run: on 4 audited tasks the hardened verifier blocked every reward-hack probe and the naive one blocked 14%. It exports training data but does not train models, and real LLM pass rates are not measured yet.',
    repo: 'https://github.com/pranav-deokar/nexus-agent-eval' as string | null,
    live: null as string | null,
  },
  {
    id: 'fin',
    index: '02',
    title: 'FinPilot AI',
    kind: 'Agentic AI · Full-stack',
    year: '2026',
    lead: 'An advisor agent that asks for missing details instead of guessing, then answers from your own documents.',
    stack: ['Gemini', 'Next.js', 'pgvector', 'Supabase', 'Zod'],
    note: 'Ten tools with a five-call budget per turn, and RAG over PDF, CSV and Excel uploads. 25 pages and six API routes behind Supabase login.',
    repo: 'https://github.com/pranav-deokar/Agentic-AI-Finance-Advisory-Agent' as string | null,
    live: 'https://finpilot.pranavdeokar.in' as string | null,
  },
  {
    id: 'aqua',
    index: '03',
    title: 'AquaSweep',
    kind: 'Computer vision · Embedded',
    year: '2026–27',
    lead: 'A solar-powered boat that detects floating waste with YOLO11n on a Raspberry Pi and steers an ESP32 to collect it.',
    stack: ['YOLO11n', 'Raspberry Pi', 'ESP32', 'Kotlin', 'Jetpack Compose'],
    note: 'Field trials have not been carried out yet. The detection figures come from model evaluation, not a measured retrieval rate.',
    repo: null as string | null, // repository is currently empty on GitHub; link intentionally hidden
    live: null as string | null,
  },
  {
    id: 'grid',
    index: '04',
    title: 'Transformer fault prediction',
    kind: 'Applied ML · Backend',
    year: '2026',
    lead: 'ESP32 sensor readings in, a classified fault and a plain-English explanation out.',
    stack: ['Python', 'FastAPI', 'scikit-learn', 'OpenRouter', 'React'],
    note: 'Five endpoints, a decision tree on six features and rule checks for five fault types. The explanation falls back to a fixed message if the LLM API fails.',
    repo: 'https://github.com/pranav-deokar/transformer-fault-prediction' as string | null,
    live: null as string | null,
  },
] as const;

export const media = {
  fin: { src: '/evidence/captures/fin-landing.jpg', alt: 'FinPilot AI public landing page', w: 1440, h: 900 },
  grid: { src: '/evidence/captures/grid-landing.jpg', alt: 'Transformer monitoring landing page rendered from source', w: 1440, h: 900 },
  nexus: { src: '/evidence/captures/nexus-overview.jpg', alt: 'Nexus overview after a reference run: 7 tasks admitted, 32 agent runs, hardened verifier blocked every reward-hack probe', w: 1800, h: 1125 },
  nexusGauntlet: { src: '/evidence/captures/nexus-verifiers.jpg', alt: 'Nexus verifier gauntlet: reward-hack probes against naive, self-judging and hardened verifier levels', w: 1800, h: 1125 },
  aquaApp: { src: '/evidence/aqua-command-manual.webp', alt: 'Original AquaSweep Android control interface, manual mode', w: 412, h: 434 },
  aquaFront: { src: '/evidence/aquasweep-front.webp', alt: 'AquaSweep prototype, front', w: 170, h: 163 },
  aquaRear: { src: '/evidence/aquasweep-rear.webp', alt: 'AquaSweep prototype, rear', w: 170, h: 163 },
} as const;

export const metrics = [
  { k: 'Precision', v: 90.53, note: 'Correct detections among predicted detections.' },
  { k: 'Recall', v: 86, note: 'Detected objects among annotated objects.' },
  { k: 'F1 score', v: 88.21, note: 'Harmonic mean of precision and recall.' },
  { k: 'mAP@0.50', v: 90, note: 'Mean average precision at 0.50 overlap.' },
  { k: 'mAP@0.50:0.95', v: 63, note: 'Mean average precision across overlap thresholds.' },
] as const;

export const timeline = [
  { when: '2023 — 2027', type: 'Education', title: 'B.Tech, Computer Science', body: 'Sanjivani College of Engineering, Kopargaon, with AI/ML Honours.', fact: 'CGPA 8.98 / 10' },
  { when: 'Feb — Mar 2026', type: 'Virtual internship', title: 'ServiceNow', body: 'Built Flow Designer workflows, tested them against edge cases and added REST API integrations.', fact: 'Workflow automation' },
  { when: 'Jun — Aug 2026', type: 'Internship', title: 'Celebal Technologies', body: 'Data engineering: parameterized Azure Data Factory loads into Delta Lake, then a Bronze, Silver, Gold PySpark pipeline with run-stopping SQL checks.', fact: '7,946 rows · 4 datasets · 15+ checks' },
  { when: '9 Aug 2026', type: 'Intellectual property', title: 'Registered industrial design', body: 'Floating waste collection boat, registered jointly with the team and guide.', fact: 'No. 512756-001 · Class 12-06' },
  { when: '25–27 Feb 2027', type: 'Research · accepted', title: 'ICIP 2027', body: 'Oral presentation at VIT Pune, Sensors and IoT track.', fact: 'Accepted, not yet published' },
] as const;

export const stack = [
  { group: 'LLM evaluation', note: 'What Nexus is built on: deciding whether a score can be trusted, and turning verified runs into training data.', items: ['Verifier design', 'Reward-hack audits', 'Benchmark construction', 'Statistical testing', 'SFT and RL data export', 'Agent sandboxes'] },
  { group: 'LLM & agents', note: 'Tool-calling agents and retrieval, from FinPilot AI and the transformer explanations.', items: ['Gemini API', 'OpenRouter', 'Tool calling', 'RAG and embeddings', 'pgvector', 'LangChain, LangGraph', 'Prompt engineering'] },
  { group: 'Core', note: 'The languages I write most.', items: ['Python', 'SQL', 'Java', 'C / C++', 'JavaScript', 'TypeScript'] },
  { group: 'Machine learning', note: 'Classical models, evaluated properly.', items: ['scikit-learn', 'Computer vision', 'YOLO11n', 'TensorFlow Lite', 'Model evaluation', 'F1 and accuracy'] },
  { group: 'Data', note: 'From the Celebal Technologies internship.', items: ['PySpark', 'Delta Lake', 'Databricks', 'Azure Data Factory', 'Power BI', 'Tableau'] },
  { group: 'Software', note: 'Full-stack and backend.', items: ['Next.js', 'React', 'FastAPI', 'REST APIs', 'Supabase', 'PostgreSQL'] },
  { group: 'Infrastructure & edge', note: 'Tooling, and the hardware side of AquaSweep and the transformer monitor.', items: ['Docker', 'Git', 'Linux', 'ESP32', 'Raspberry Pi', 'Kotlin'] },
] as const;

export const resumes = [
  { k: 'ai-ml', label: 'AI / ML engineering' },
  { k: 'data', label: 'Data & analytics' },
  { k: 'software', label: 'Software engineering' },
] as const;

/** The card box. Only facts the owner has stated or that are already on the pages above. */
export type DeckEntry = {
  id: string;
  face: { kind: 'empty'; kicker: string; title: string; sub: string } | { kind: 'image'; kicker: string; title: string; src: string; caption: string } | { kind: 'info'; kicker: string; title: string; rows: { t: string; d: string }[] };
  kicker: string;
  title: string;
  text: string;
  links?: { label: string; href?: string; inspect?: { src: string; alt: string } }[];
};
export const deck: DeckEntry[] = [
  {
    id: 'copyright',
    face: { kind: 'image', kicker: 'Intellectual property', title: 'Copyright', src: '/evidence/copyright-certificate.webp', caption: 'Registered 25 Aug 2026' },
    kicker: 'Intellectual property · card 1', title: 'Copyright registered', text: 'AI-Based Student Performance Analyzer, an AI-powered student analytics system built with Python and Flask that predicts grades, flags at-risk students and suggests personalised actions. Registered on 25 August 2026 (certificate SW-2026023576, application SW-22769/2026-CO), co-authored with Ritesh Narendra Deshmukh and Dhanraj Mahendra Deshmukh.',
    links: [{ label: 'View certificate', inspect: { src: '/evidence/copyright-certificate.webp', alt: 'Copyright Office, Government of India: registration certificate for AI-Based Student Performance Analyzer' } }],
  },
  {
    id: 'design',
    face: { kind: 'image', kicker: 'Patent Office, India', title: 'Design', src: '/evidence/design-certificate.webp', caption: 'Registered 9 Aug 2026' },
    kicker: 'Intellectual property · card 2', title: 'Design registered', text: 'Industrial design No. 512756-001, class 12-06, for the floating waste collection boat. Registered on 9 August 2026 and certified by the Patent Office, Government of India on 22 October 2026. Held jointly with the AquaSweep team and guide.',
    links: [{ label: 'View certificate', inspect: { src: '/evidence/design-certificate.webp', alt: 'Patent Office, Government of India: certificate of registration of design 512756-001, floating waste collection boat' } }],
  },
  {
    id: 'recognition',
    face: { kind: 'info', kicker: 'Competitions', title: 'Recognition', rows: [
      { t: 'India Innovates 2026', d: 'Finalist in the national round, with SWACHH-AI.' },
      { t: 'eVIHack 1.0', d: '2nd runner-up, August to September 2025.' },
      { t: 'KPIT Sparkle', d: 'AquaSweep was shortlisted for the SME review round.' },
      { t: 'NHAI Hackathon 7.0', d: 'FaceGuard Edge proposal: offline face recognition with liveness.' },
    ] },
    kicker: 'Competitions · card 3', title: 'Recognition', text: 'Finalist at India Innovates 2026 (national round, SWACHH-AI) and 2nd runner-up at eVIHack 1.0. AquaSweep was shortlisted for the SME review round of KPIT Sparkle, and a FaceGuard Edge proposal was prepared for NHAI Hackathon 7.0.',
  },
  {
    id: 'education',
    face: { kind: 'info', kicker: 'Education', title: 'Education', rows: [
      { t: '2023 – 2027', d: 'B.Tech Computer Science Engineering, AI/ML Honours. Sanjivani College of Engineering, Kopargaon (SPPU). CGPA 8.98.' },
      { t: 'HSC · 2023', d: 'Shreeganesh Junior College, Korhale. 82%.' },
      { t: 'SSC · 2021', d: 'Shivshankar Vidyamandir, Rawande. 88%.' },
      { t: 'Course · Jul 2026', d: 'Agentic AI Engineering Masterclass, Udemy.' },
    ] },
    kicker: 'Education · card 4', title: 'Education and training', text: 'B.Tech in Computer Science Engineering with AI/ML Honours at Sanjivani College of Engineering, Kopargaon (SPPU), CGPA 8.98. HSC 82% (2023) and SSC 88% (2021). Completed the Agentic AI Engineering Masterclass on Udemy in July 2026.',
  },
  {
    id: 'nexus-steps',
    face: { kind: 'info', kicker: 'How it works', title: 'Nexus', rows: nexusSteps.map((l) => ({ t: l.t, d: l.d })) },
    kicker: 'Under the hood · Nexus', title: 'Can the score be trusted?', text: nexusSteps.map((l) => `${l.t}: ${l.d}`).join(' '),
  },
  {
    id: 'fin-steps',
    face: { kind: 'info', kicker: 'How it works', title: 'FinPilot AI', rows: finSteps.map((l) => ({ t: l.t, d: l.d })) },
    kicker: 'Under the hood · FinPilot AI', title: 'One question, four steps.', text: finSteps.map((l) => `${l.t}: ${l.d}`).join(' '),
  },
  {
    id: 'aqua-layers',
    face: { kind: 'info', kicker: 'How it works', title: 'AquaSweep', rows: aquaLayers.map((l) => ({ t: l.title, d: l.body })) },
    kicker: 'Under the hood · AquaSweep', title: 'Six layers, one boat.', text: aquaLayers.map((l) => `${l.title}: ${l.body}`).join(' '),
  },
  {
    id: 'grid-pipeline',
    face: { kind: 'info', kicker: 'How it works', title: 'Transformer', rows: gridPipeline.map((l) => ({ t: l.t, d: l.d })) },
    kicker: 'Under the hood · Transformer fault prediction', title: 'Sensor to explanation.', text: gridPipeline.map((l) => `${l.t}: ${l.d}`).join(' '),
  },
  {
    id: 'more',
    face: { kind: 'info', kicker: 'Also built', title: 'More projects', rows: [
      { t: 'SmartDesk', d: 'IoT study monitoring with ESP32-CAM, MediaPipe, FastAPI and React. The IEEE-format paper is written, not yet published.' },
      { t: 'FaceGuard Edge', d: 'Offline face recognition and liveness for React Native. Proposal stage.' },
      { t: 'Food Delivery Analytics', d: 'The data engineering capstone from the Celebal Technologies internship.' },
    ] },
    kicker: 'Also built · card 9', title: 'More projects', text: 'SmartDesk is an IoT study-monitoring system whose paper is written but not yet published. FaceGuard Edge is a proposal for offline face recognition with liveness. Food Delivery Analytics is the data engineering capstone from the Celebal internship.',
    links: [{ label: 'Food Delivery Analytics ↗', href: 'https://github.com/pranav-deokar/food-delivery-analytics_Data_Engineering' }],
  },
];
