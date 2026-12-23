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
  { n: '02', title: 'Reasoning', text: 'Retrieval, tool selection and grounded answers over a user’s own documents.', tags: 'Gemini API · RAG · pgvector · FastAPI', proof: 'FinPilot AI' },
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

export const projects = [
  {
    id: 'aqua',
    index: '01',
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
    index: '02',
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
    index: '03',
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
    index: '04',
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
  { group: 'LLM & agentic AI', items: ['Gemini API', 'RAG', 'Tool calling', 'LangChain', 'pgvector'] },
  { group: 'Data', items: ['PySpark', 'Delta Lake', 'Databricks', 'Azure Data Factory', 'Power BI', 'Tableau'] },
  { group: 'Software', items: ['Next.js', 'React', 'FastAPI', 'REST APIs', 'Supabase', 'PostgreSQL'] },
  { group: 'Infrastructure & edge', items: ['Docker', 'Git', 'Linux', 'ESP32', 'Raspberry Pi', 'Kotlin'] },
] as const;

export const resumes = [
  { k: 'ai-ml', label: 'AI / ML engineering' },
  { k: 'data', label: 'Data & analytics' },
  { k: 'software', label: 'Software engineering' },
] as const;
