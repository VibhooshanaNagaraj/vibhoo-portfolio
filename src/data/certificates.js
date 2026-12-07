export const certificateCategories = [
  { id: 'all', label: 'All Certificates' },
  { id: 'academic', label: 'Academic & Elite' },
  { id: 'internship', label: 'Internships' },
  { id: 'course', label: 'Technical Courses' },
  { id: 'merit', label: 'Merit & Hackathons' }
];

// Add verified certificate image files under public/certificates/ and set `image` to e.g. '/certificates/nptel-hci.jpg'.
// Never displays fabricated certificate visuals: when `image` is null, shows an honest "Verified Record · Image Upload Pending" editorial card.
export const certificatesData = [
  {
    id: 'cert-nptel-hci',
    title: 'Human Computer Interaction (NPTEL Elite)',
    issuer: 'NPTEL · IIT',
    category: 'academic',
    categoryLabel: 'Academic & Elite',
    date: '2026',
    score: 'Consolidated Score: 96% (Elite)',
    description:
      'Awarded NPTEL Elite certification in Human Computer Interaction with a consolidated score of 96%.',
    image: null
  },
  {
    id: 'cert-skimitar',
    title: 'Machine Learning Internship Certificate',
    issuer: 'Skimitar Hindusthan Pvt. Ltd.',
    category: 'internship',
    categoryLabel: 'Internship',
    date: 'June 2026',
    score: '15-Day Offline Internship',
    description:
      'Official completion certificate for the 15-day offline Machine Learning internship at Skimitar Hindusthan Pvt. Ltd.',
    image: null
  },
  {
    id: 'cert-saiket',
    title: 'Machine Learning Internship Certificate',
    issuer: 'Saiket Systems',
    category: 'internship',
    categoryLabel: 'Internship',
    date: '2026',
    score: '1-Month Internship',
    description:
      'Internship certification for completing data preprocessing and Machine Learning dataset preparation work at Saiket Systems.',
    image: null
  },
  {
    id: 'cert-infosys-nlp',
    title: 'Introduction to Natural Language Processing',
    issuer: 'Infosys Springboard',
    category: 'course',
    categoryLabel: 'Technical Course',
    date: '2026',
    score: 'Verified Course Completion',
    description:
      'Technical course certification covering foundational Natural Language Processing concepts and text pipelines.',
    image: null
  },
  {
    id: 'cert-young-turks',
    title: 'Naukri Campus Young Turks 2026 — Certificate of Merit',
    issuer: 'Naukri Campus · HCLTech',
    category: 'merit',
    categoryLabel: 'Merit & Assessment',
    date: '2026',
    score: '93.91 Percentile',
    description:
      'Certificate of Merit recognizing 93.91 percentile achievement in Naukri Campus Young Turks 2026.',
    image: null
  }
];

