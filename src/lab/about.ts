// The copy of /about. It lives inside about.astro, so the studies carry a copy of it;
// tests/lab.spec.ts fails if the two ever differ.
export const SELVES = ['an ML engineer.', 'a tool builder.', 'a tea drinker, never coffee.', 'a quiet meditator.'];

export const EXPERIENCE = [
  { period: '2026 - Present', role: 'Senior Machine Learning Engineer', organization: '6sense', url: 'https://6sense.com', description: 'Leading Forward-Deployed Engineering (FDE) for predictive ML, working with customers on model health and custom workflows and bringing feedback into product decisions. Also working on model explainability, account embeddings, knowledge-graph prototyping, and AI agent evaluations.' },
  { period: '2019 - 2026', role: 'Data Scientist III', organization: 'Avathon', url: 'https://avathon.com', description: 'Industrial forecasting, anomaly detection, MLOps, and MCP agent workflows.' },
  { period: '2017 - 2019', role: 'Graduate Research Assistant', organization: 'Texas A&M University', url: 'https://www.tamu.edu', description: 'M.S. Industrial Engineering (Applied Statistics). Wind-turbine failure prediction.' },
];

interface Entry { title: string; meta: string; url?: string }
export const LEDGERS: { heading: string; items: Entry[] }[] = [
  {
    heading: 'Recognition',
    items: [
      { title: 'Winner, Ragathon by LlamaIndex (StreamLens)', meta: '2024', url: 'https://github.com/rohrao/llamaindex_RAGathon' },
      { title: 'Outstanding Master of Science Student, Texas A&M', meta: '2019' },
      { title: '2nd Runner-up, Texas Datathon by Citadel', meta: '2018' },
    ],
  },
  {
    heading: 'Patents',
    items: [
      { title: 'Calculating energy loss during an outage', meta: 'US12066472B2 · Granted 2024', url: 'https://patents.google.com/patent/US12066472B2/en' },
      { title: 'Predicting energy production for energy generating assets', meta: 'US20230214703A1 · Published 2023', url: 'https://patents.google.com/patent/US20230214703A1/en' },
      { title: 'Dimension measurement using image processing for defect separation', meta: 'IN201721044402 · Filed 2017', url: 'https://patents.google.com/patent/IN201721044402A/en' },
    ],
  },
];

export const BIO = [
  'Originally from Gujarat, now in San Francisco. My path into machine learning ran through mechanical engineering and applied statistics, and I still care most about what actually holds up once messy real-world data hits a model.',
  'On the side, I build small tools and run my own experiments instead of taking benchmarks at face value: extensions for the Pi coding agent, text watermarking labs, and <a href="https://huggingface.co/jayshah5696/Gujarati-Llama-7b-Base" target="_blank" rel="noopener noreferrer">Gujarati Llama</a>, a model I fine-tuned on 60k English-Gujarati pairs because Indic languages are still poorly served by modern AI.',
  "Outside work, I follow cricket closely, drink tea (never coffee), and keep a daily yoga and meditation practice that even survived a newborn's sleep schedule. Most of my non-ML reading leans toward systems thinking, philosophy, and energy policy.",
];
