export const projectCategories = [
  { id: 'all', label: 'All Works' },
  { id: 'ai-cv', label: 'AI & Computer Vision' },
  { id: 'ai-nlp', label: 'AI & NLP' },
  { id: 'healthcare-agri', label: 'Healthcare & AgriTech' },
  { id: 'web', label: 'Web Systems' }
];

// Note: Set githubUrl and liveUrl to actual repository/deployment URLs when ready.
// Empty strings render clean "Repository Pending" / "Demo Pending" states without inventing URLs.
export const projectsData = [
  {
    id: 'tailor-io',
    index: '01',
    title: 'TAILOR.IO',
    subtitle: 'AI-Powered Fabric Defect Detection System',
    category: 'ai-cv',
    categoryLabel: 'Computer Vision · YOLOv8',
    year: '2026',
    description:
      'An automated textile quality inspection system powered by YOLOv8 computer vision to detect fabric defects accurately in real time.',
    problemStatement:
      'Manual fabric inspection in textile manufacturing is slow, fatigue-prone, and inconsistent—allowing subtle weaving flaws, tears, and stains to pass unnoticed into finished batches.',
    solution:
      'Built a YOLOv8-based computer vision detection pipeline paired with visual inspection previews that localizes surface anomalies, classifies defect types, and supports automated quality assurance workflows.',
    technologies: ['Python', 'YOLOv8', 'Computer Vision', 'OpenCV', 'Deep Learning', 'Streamlit'],
    highlights: [
      'Real-time defect localization and bounding-box visualization',
      'Automated quality inspection scoring for textile surfaces',
      'Designed for practical deployment in inspection portals'
    ],
    previewTheme: {
      bg: '#EAE0D2',
      accent: '#493629',
      tag: 'CV · YOLOv8'
    },
    screenshots: [
      {
        title: 'Defect Inference Overview',
        caption: 'YOLOv8 detection pipeline highlighting textile surface anomalies.',
        image: null
      },
      {
        title: 'Quality Inspection Summary',
        caption: 'Automated batch inspection metrics and defect classification.',
        image: null
      }
    ],
    githubUrl: 'https://github.com/VibhooshanaNagaraj/fabric-defect-detection',
    liveUrl: ''
  },
  {
    id: 'lingualearn',
    index: '02',
    title: 'LINGUALEARN',
    subtitle: 'Multilingual Learning Platform',
    category: 'ai-nlp',
    categoryLabel: 'EdTech · Multilingual',
    year: '2026',
    description:
      'An inclusive multilingual learning platform crafted to help learners bridge regional and global language barriers with structured interactive experiences.',
    problemStatement:
      'Learners from diverse linguistic backgrounds often struggle with single-language educational tools that lack intuitive cross-language scaffolding and contextual practice.',
    solution:
      'Engineered an accessible web learning interface supporting multilingual pathways, structured vocabulary and comprehension exercises, and learner-friendly visual progression.',
    technologies: ['Python', 'NLP', 'HTML', 'CSS', 'JavaScript', 'React'],
    highlights: [
      'Multi-language learning flows tailored for clarity and retention',
      'Clean, distraction-free editorial interface for focused study',
      'Modular content architecture ready for additional language packs'
    ],
    previewTheme: {
      bg: '#E6DAC8',
      accent: '#634A38',
      tag: 'NLP · EdTech'
    },
    screenshots: [
      {
        title: 'Language Track Workspace',
        caption: 'Guided multilingual lesson structure with clean typography.',
        image: null
      },
      {
        title: 'Interactive Practice Flow',
        caption: 'Contextual reinforcement modules designed for rapid comprehension.',
        image: null
      }
    ],
    githubUrl: '',
    liveUrl: ''
  },
  {
    id: 'pasum-ai',
    index: '03',
    title: "PASUM'AI",
    subtitle: 'AI-Powered Agriculture Assistance Platform',
    category: 'healthcare-agri',
    categoryLabel: 'AgriTech · Machine Learning',
    year: '2026',
    description:
      'An intelligent smart-farming assistant delivering crop health insights, weather context, pest risk awareness, yield prediction, and actionable agricultural guidance.',
    problemStatement:
      'Smallholder farmers frequently lack timely, localized intelligence on crop stress, pest outbreaks, and weather shifts, resulting in preventable yield loss and inefficient resource use.',
    solution:
      'Developed an AI-assisted agricultural decision support platform combining predictive ML models with crop health diagnostics, weather insights, and clear farming recommendations.',
    technologies: ['Python', 'Machine Learning', 'Computer Vision', 'Streamlit', 'HTML', 'CSS'],
    highlights: [
      'Crop health assessment and pest risk intelligence',
      'Yield prediction and localized weather-aware insights',
      'Actionable farming recommendations in an accessible UI'
    ],
    previewTheme: {
      bg: '#E3DBC9',
      accent: '#493629',
      tag: 'ML · AgriTech'
    },
    screenshots: [
      {
        title: 'Crop Health & Advisory View',
        caption: 'Unified smart farming overview combining diagnostics and weather signals.',
        image: null
      },
      {
        title: 'Yield & Pest Risk Panel',
        caption: 'Predictive insights structured for quick field decisions.',
        image: null
      }
    ],
    githubUrl: '',
    liveUrl: ''
  },
  {
    id: 'nimirnthu-nilu',
    index: '04',
    title: 'NIMIRNTHU NILU',
    subtitle: 'AI-Powered Grievance Management System',
    category: 'ai-nlp',
    categoryLabel: 'Civic AI · NLP',
    year: '2026',
    description:
      'An intelligent grievance management portal supporting text and voice complaints with speech-to-text conversion and ML-driven complaint classification.',
    problemStatement:
      'Public and institutional grievance portals often receive high volumes of unstructured complaints in mixed formats, delaying routing, prioritization, and resolution.',
    solution:
      'Created a streamlined grievance platform integrating speech-to-text input, NLP preprocessing, and machine learning classification to automatically categorize and route submissions.',
    technologies: ['Python', 'NLP', 'Machine Learning', 'Speech-to-Text', 'HTML', 'CSS', 'JavaScript'],
    highlights: [
      'Supports both text and voice complaint submissions',
      'Automated ML-based complaint categorization and routing',
      'Clear tracking workflow built for transparency and speed'
    ],
    previewTheme: {
      bg: '#EADFD0',
      accent: '#574031',
      tag: 'NLP · Civic Tech'
    },
    screenshots: [
      {
        title: 'Complaint Submission Portal',
        caption: 'Accessible text and voice-enabled grievance intake interface.',
        image: null
      },
      {
        title: 'Automated Classification Queue',
        caption: 'ML-powered categorization for faster administrative routing.',
        image: null
      }
    ],
    githubUrl: 'https://github.com/VibhooshanaNagaraj/Grievance-Portal',
    liveUrl: ''
  },
  {
    id: 'nuvi',
    index: '05',
    title: 'NUVI',
    subtitle: 'AI-Powered Offline-First Digital Healthcare Platform',
    category: 'healthcare-agri',
    categoryLabel: 'Healthcare AI · Hackathon Runner-Up',
    year: '2026',
    description:
      'An offline-first digital healthcare platform built with Team ML FREAKS (Runner-Up at NSCET Nexora 2026) to deliver reliable AI health support even in low-connectivity regions.',
    problemStatement:
      'Rural and semi-urban communities often face unreliable internet connectivity alongside limited access to primary clinical triage and digital health records.',
    solution:
      'Architected an offline-first digital healthcare workflow combining local-first resilience with AI-assisted symptom guidance and patient record accessibility.',
    technologies: ['Python', 'Machine Learning', 'React', 'JavaScript', 'Offline-First Architecture'],
    highlights: [
      'Runner-Up project at NSCET Nexora 2026 (30-hour inter-college hackathon)',
      'Designed around offline-first reliability for underserved areas',
      'Built collaboratively with Team ML FREAKS'
    ],
    previewTheme: {
      bg: '#ECE2D5',
      accent: '#493629',
      tag: 'HealthTech · Offline-First'
    },
    screenshots: [
      {
        title: 'Offline-First Triage Interface',
        caption: 'Resilient healthcare workflow designed for low-connectivity environments.',
        image: null
      },
      {
        title: 'Patient Guidance & Sync State',
        caption: 'Structured health summary with local persistence and sync readiness.',
        image: null
      }
    ],
    githubUrl: '',
    liveUrl: ''
  },
  {
    id: 'dhana-book-store',
    index: '06',
    title: 'DHANA BOOK STORE',
    subtitle: 'Smart Billing System with LocalStorage',
    category: 'web',
    categoryLabel: 'Frontend · Web System',
    year: '2025',
    description:
      'A fast, zero-backend smart retail billing and inventory tracking web application engineered with HTML, CSS, JavaScript, and browser LocalStorage.',
    problemStatement:
      'Independent bookstores need a lightweight, reliable billing and invoice workflow that operates smoothly on standard browsers without complex server maintenance.',
    solution:
      'Designed and built a clean point-of-sale billing interface featuring item management, real-time invoice calculation, bill history, and persistent LocalStorage state.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'LocalStorage'],
    highlights: [
      'Instant bill generation with automatic totals and item lookup',
      'Persistent invoice and catalog storage via LocalStorage',
      'Responsive, print-friendly retail layout'
    ],
    previewTheme: {
      bg: '#E8DDD0',
      accent: '#6B523F',
      tag: 'Web · JavaScript'
    },
    screenshots: [
      {
        title: 'Smart Billing Counter',
        caption: 'Streamlined book entry, quantity adjustments, and live invoice calculation.',
        image: null
      },
      {
        title: 'Persistent Ledger View',
        caption: 'Browser-persisted billing records stored via LocalStorage.',
        image: null
      }
    ],
    githubUrl: 'https://github.com/VibhooshanaNagaraj/dhana-book-store-billing',
    liveUrl: 'https://dhana-book-store-billing.vercel.app'
  }
];
