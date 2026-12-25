/**
 * Verified content only. Every figure below comes from the owner's resume data,
 * the project READMEs, or the research evaluation already published on the
 * previous portfolio build. Nothing here is estimated or invented.
 */

export const identity = {
  name: 'Pranav Deokar',
  fullName: 'Pranav Balasaheb Deokar',
  role: 'Computer engineer',
  line: 'AI/ML · intelligent software · data-driven systems',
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
  { n: '01', title: 'Perception', text: 'Image recognition and sensor classification that run on small hardware.', tags: 'YOLO11n · TensorFlow Lite · scikit-learn', proof: 'AquaSweep · Transformer monitoring' },
  { n: '02', title: 'Reasoning', text: 'Retrieval, tool selection and grounded answers over a user’s own documents.', tags: 'Gemini API · RAG · pgvector · FastAPI', proof: 'NEXUS · FinPilot AI' },
  { n: '03', title: 'Data', text: 'Ingestion, transformation and validation that stops a pipeline when it should.', tags: 'SQL · PySpark · Delta Lake · Azure Data Factory', proof: 'Celebal Technologies' },
  { n: '04', title: 'Software', text: 'Interfaces, APIs and role-based workflows built to be used by other people.', tags: 'Next.js · React · REST · Supabase · Java', proof: 'FinPilot AI · AtomQuest' },
  { n: '05', title: 'Edge', text: 'Embedded control and offline-first monitoring where the network cannot be trusted.', tags: 'ESP32 · Raspberry Pi · UART · Kotlin', proof: 'AquaSweep' },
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

export const atomRoles = [
  { t: 'Employee', d: 'Creates goals with targets and weightage, submits the goal sheet, performs check-ins.' },
  { t: 'Manager', d: 'Reviews and approves submissions, tracks the team’s achievement.' },
  { t: 'Admin', d: 'Governs the cycle, reviews audit trails and organization-wide analytics.' },
] as const;

export const nexusSteps = [
  { n: '01', t: 'Generate tasks', d: 'Seeded software-engineering tasks; expected outputs come from executed reference solutions.' },
  { n: '02', t: 'Admit and audit', d: 'Reject non-equivalent mutants, test determinism and harden verifiers against scripted adversaries.' },
  { n: '03', t: 'Evaluate agents', d: 'Run coding agents in isolated workspaces and compare L0, L1 and L2 verdicts.' },
  { n: '04', t: 'Analyze trajectories', d: 'Replay runs, test counterfactuals and flag weak-verifier passes that fail L2.' },
  { n: '05', t: 'Export verified data', d: 'Quality gates, lineage and deduplication for SFT, preference pairs and RL rollouts.' },
] as const;

export const projects = [
  {
    id: 'nexus',
    index: '01',
    title: 'NEXUS',
    kind: 'AI evaluation · Agent infrastructure',
    year: '2026',
    lead: 'Executable benchmarks for coding agents that test whether a model earned its score, rather than merely passed a test.',
    stack: ['Node.js', 'Python', 'Docker', 'Supabase', 'OpenRouter', 'Three.js'],
    note: 'Seven deterministic task families, three verifier strengths and seven scripted reward-hack probes. Reference and adversarial controls are documented; real-model performance is not claimed.',
    repo: 'https://github.com/pranav-deokar/nexus-agent-eval',
    live: null as string | null,
  },
  {
    id: 'aqua',
    index: '02',
    title: 'AquaSweep',
    kind: 'Edge AI · Robotics',
    year: '2026–27',
    lead: 'A solar-powered autonomous boat that sees floating waste, decides, and collects it.',
    stack: ['YOLO11n', 'Raspberry Pi', 'ESP32', 'Kotlin', 'Jetpack Compose'],
    note: 'Field trials have not been carried out yet. Detection figures are from the research evaluation, not a measured retrieval rate.',
    repo: null as string | null, // repository is currently empty on GitHub; link intentionally hidden
    live: null as string | null,
  },
  {
    id: 'fin',
    index: '03',
    title: 'FinPilot AI',
    kind: 'Agentic AI · Full-stack',
    year: '2026',
    lead: 'An advisor that asks the right questions before it answers, and reasons over your own documents.',
    stack: ['Gemini', 'Next.js', 'PostgreSQL', 'pgvector', 'Zod'],
    note: '25 application pages and six API routes with authentication and email verification.',
    repo: 'https://github.com/pranav-deokar/Agentic-AI-Finance-Advisory-Agent',
    live: 'https://finpilot.pranavdeokar.in',
  },
  {
    id: 'grid',
    index: '04',
    title: 'Transformer fault prediction',
    kind: 'Machine learning · IoT',
    year: '2026',
    lead: 'From a transformer’s sensors to a classified fault and a plain-language explanation.',
    stack: ['Python', 'FastAPI', 'scikit-learn', 'ESP32', 'React'],
    note: 'Rule-based checks cover overheating, overload and voltage instability. The LLM explanation falls back gracefully when the API fails.',
    repo: 'https://github.com/pranav-deokar/transformer-fault-prediction',
    live: null as string | null,
  },
  {
    id: 'atom',
    index: '05',
    title: 'AtomQuest',
    kind: 'Full-stack · Analytics',
    year: '2026',
    lead: 'Goal setting, approval and quarterly review for a whole organization, with an audit trail.',
    stack: ['React', 'Supabase', 'PostgreSQL', 'Row Level Security'],
    note: 'Built for AtomQuest Hackathon 1.0. Review windows: Q1, Q2, Q3 and Q4 / Annual.',
    repo: 'https://github.com/pranav-deokar/AtomQuest-Goal-Intelligence-Platform',
    live: 'https://atom-quest-goal-intelligence-platfo.vercel.app/',
  },
] as const;

export const media = {
  nexus: { src: '/evidence/nexus-architecture.svg', alt: 'NEXUS architecture diagram: task generation, verifier admission, agent execution, analysis and verified dataset export', w: 1440, h: 900 },
  fin: { src: '/evidence/captures/fin-landing.jpg', alt: 'FinPilot AI public landing page', w: 1440, h: 900 },
  grid: { src: '/evidence/captures/grid-landing.jpg', alt: 'Transformer monitoring landing page rendered from source', w: 1440, h: 900 },
  atom: { src: '/evidence/captures/atom-landing.jpg', alt: 'AtomQuest public sign-in page', w: 1440, h: 900 },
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
  { when: '2023 — 2027', type: 'Education', title: 'B.Tech Computer Engineering', body: 'Sanjivani College of Engineering, Kopargaon. AI/ML Honours.', fact: 'CGPA 8.98 / 10' },
  { when: 'Feb — Mar 2026', type: 'Virtual internship', title: 'ServiceNow', body: 'System administration, Flow Designer workflows, REST integration and testing.', fact: 'Workflow automation' },
  { when: 'Jun — Aug 2026', type: 'Internship', title: 'Celebal Technologies', body: 'Data engineering: parameterized Azure Data Factory ingestion and PySpark / Delta Lake transformations.', fact: '7,946 rows · 4 datasets · 15+ SQL checks' },
  { when: '9 Aug 2026', type: 'Intellectual property', title: 'Registered industrial design', body: 'Floating waste collection boat, jointly registered with the team and guide.', fact: 'No. 512756-001 · Class 12-06' },
  { when: '25–27 Feb 2027', type: 'Research · accepted', title: 'ICIP 2027', body: 'Oral presentation at VIT Pune, Sensors and IoT track.', fact: 'Accepted, not yet published' },
] as const;

export const stack = [
  { group: 'Core', items: ['Python', 'SQL', 'Java', 'C / C++', 'JavaScript', 'TypeScript'] },
  { group: 'Machine learning', items: ['scikit-learn', 'YOLO11n', 'TensorFlow Lite', 'Computer vision', 'Model evaluation'] },
  { group: 'LLM & agentic AI', items: ['Gemini API', 'RAG', 'Tool calling', 'Agent evaluation', 'Verifier hardening', 'LangChain', 'pgvector'] },
  { group: 'Data', items: ['PySpark', 'Delta Lake', 'Databricks', 'Azure Data Factory', 'Power BI', 'Tableau'] },
  { group: 'Software', items: ['Next.js', 'React', 'FastAPI', 'REST APIs', 'Supabase', 'PostgreSQL'] },
  { group: 'Infrastructure & edge', items: ['Docker', 'Git', 'Linux', 'ESP32', 'Raspberry Pi', 'Kotlin'] },
] as const;

export const resumes = [
  { k: 'ai-ml', label: 'AI / ML engineering' },
  { k: 'data', label: 'Data & analytics' },
  { k: 'software', label: 'Software engineering' },
] as const;

/**
 * The card box. Only facts the owner has stated or that are already on the pages above.
 * Copyright and Patent are intentionally empty until the documents are supplied.
 */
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
      { t: 'KPIT Sparkle', d: 'AquaSweep was shortlisted for the SME review round.' },
      { t: 'AtomQuest Hackathon 1.0', d: 'AtomQuest, a goal-intelligence platform, was built for this event.' },
      { t: 'NHAI Hackathon 7.0', d: 'A proposal was prepared for FaceGuard Edge, offline face recognition with liveness.' },
    ] },
    kicker: 'Competitions · card 3', title: 'Recognition', text: 'AquaSweep was shortlisted for the SME review round of KPIT Sparkle. AtomQuest was built for AtomQuest Hackathon 1.0. A FaceGuard Edge proposal was prepared for NHAI Hackathon 7.0.',
  },
  {
    id: 'education',
    face: { kind: 'info', kicker: 'Education', title: 'Education', rows: [
      { t: '2023 – 2027', d: 'B.Tech Computer Engineering, AI/ML Honours. Sanjivani College of Engineering, Kopargaon (SPPU). CGPA 8.98.' },
      { t: 'HSC · 2023', d: 'Shreeganesh Junior College, Korhale. 82%.' },
      { t: 'SSC · 2021', d: 'Shivshankar Vidyamandir, Rawande. 88%.' },
    ] },
    kicker: 'Education · card 4', title: 'Where I studied', text: 'B.Tech in Computer Engineering with AI/ML Honours at Sanjivani College of Engineering, Kopargaon (SPPU), CGPA 8.98. HSC 82% (2023) and SSC 88% (2021).',
  },
  {
    id: 'nexus-engine',
    face: { kind: 'info', kicker: 'How it works', title: 'NEXUS', rows: nexusSteps.map((s) => ({ t: s.t, d: s.d })) },
    kicker: 'Under the hood · NEXUS', title: 'A score worth trusting.', text: nexusSteps.map((s) => `${s.t}: ${s.d}`).join(' '),
    links: [{ label: 'Architecture ↗', href: 'https://github.com/pranav-deokar/nexus-agent-eval/blob/main/docs/architecture.md' }, { label: 'Methodology ↗', href: 'https://github.com/pranav-deokar/nexus-agent-eval/blob/main/docs/methodology.md' }],
  },
  {
    id: 'aqua-layers',
    face: { kind: 'info', kicker: 'How it works', title: 'AquaSweep', rows: aquaLayers.map((l) => ({ t: l.title, d: l.body })) },
    kicker: 'Under the hood · AquaSweep', title: 'Six layers, one boat.', text: aquaLayers.map((l) => `${l.title}: ${l.body}`).join(' '),
  },
  {
    id: 'fin-steps',
    face: { kind: 'info', kicker: 'How it works', title: 'FinPilot AI', rows: finSteps.map((l) => ({ t: l.t, d: l.d })) },
    kicker: 'Under the hood · FinPilot AI', title: 'One question, four steps.', text: finSteps.map((l) => `${l.t}: ${l.d}`).join(' '),
  },
  {
    id: 'grid-pipeline',
    face: { kind: 'info', kicker: 'How it works', title: 'Transformer', rows: gridPipeline.map((l) => ({ t: l.t, d: l.d })) },
    kicker: 'Under the hood · Transformer fault prediction', title: 'Sensor to explanation.', text: gridPipeline.map((l) => `${l.t}: ${l.d}`).join(' '),
  },
  {
    id: 'atom-roles',
    face: { kind: 'info', kicker: 'How it works', title: 'AtomQuest', rows: atomRoles.map((l) => ({ t: l.t, d: l.d })) },
    kicker: 'Under the hood · AtomQuest', title: 'Three roles, one cycle.', text: atomRoles.map((l) => `${l.t}: ${l.d}`).join(' '),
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
