/**
 * Clearly fictional sample resume dataset used strictly for public template
 * gallery thumbnails and unauthenticated template previews.
 * Never persisted into any user's actual resume record.
 */
export const SAMPLE_RESUME_DATA = {
  id: 'sample_preview_only',
  title: 'Sample Fictional Resume',
  personalInformation: {
    fullName: 'Aarav Mehta',
    professionalTitle: 'Software Developer',
    email: 'aarav.mehta@example.com',
    phone: '+91 98000 12345',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    linkedin: 'https://www.linkedin.com/in/aarav-mehta-sample',
    github: 'https://github.com/aarav-sample',
    portfolio: 'https://aarav-sample.example.com',
    profilePhoto: null,
    includePhoto: false,
  },
  selectedIntroductionType: 'Professional Summary',
  professionalSummary:
    'Detail-oriented Software Developer experienced in building responsive web interfaces, modular frontend components, and clean RESTful API integrations.',
  careerObjective:
    'Seeking a Software Developer role to apply strong programming fundamentals and web application project experience.',
  education: [
    {
      id: 'sample_edu_1',
      institutionName: 'Deccan Institute of Technology',
      qualification: "Bachelor's Degree",
      customQualification: '',
      universityOrBoard: 'State Technical University',
      fieldOfStudy: 'Computer Science & Engineering',
      location: 'Bengaluru, India',
      startYear: '2019',
      endYear: '2023',
      currentlyStudying: false,
      expectedGraduationYear: '',
      gradeType: 'CGPA',
      gradeValue: '8.7',
      gradeScale: '10',
      achievements: 'Relevant Coursework: Data Structures, Databases, Web Engineering',
    },
  ],
  workExperience: [
    {
      id: 'sample_exp_1',
      companyName: 'Northstar Systems Pvt. Ltd.',
      jobTitle: 'Frontend Developer',
      employmentType: 'Full-Time',
      customEmploymentType: '',
      department: 'Product Engineering',
      location: 'Bengaluru, India',
      workMode: 'Hybrid',
      startDate: '2023-07',
      endDate: '',
      currentlyWorking: true,
      responsibilities: [
        'Developed accessible form workflows and reusable UI components in React.js.',
        'Collaborated with backend engineers to integrate REST APIs cleanly.',
      ],
      achievements: [
        'Documented shared component guidelines for consistent interface spacing.',
      ],
      technologies: 'React.js, JavaScript, Tailwind CSS, Git',
    },
  ],
  skills: {
    technicalSkills: [
      { id: 's_1', name: 'JavaScript', proficiency: 'Advanced' },
      { id: 's_2', name: 'React.js', proficiency: 'Advanced' },
      { id: 's_3', name: 'HTML5 & CSS3', proficiency: 'Advanced' },
      { id: 's_4', name: 'SQL', proficiency: 'Intermediate' },
    ],
    softSkills: [
      { id: 's_5', name: 'Communication' },
      { id: 's_6', name: 'Problem Solving' },
    ],
    toolsAndTechnologies: [
      { id: 's_7', name: 'Git & GitHub', proficiency: 'Advanced' },
      { id: 's_8', name: 'Visual Studio Code', proficiency: 'Advanced' },
    ],
    languages: [
      {
        id: 'l_1',
        name: 'English',
        proficiency: 'Professional Working Proficiency',
      },
      { id: 'l_2', name: 'Hindi', proficiency: 'Native / Bilingual' },
    ],
    showProficiency: false,
  },
  projects: [
    {
      id: 'sample_prj_1',
      title: 'Campus Library Portal',
      projectType: 'Academic Project',
      customProjectType: '',
      role: 'Frontend Lead',
      startDate: '2022-08',
      endDate: '2023-01',
      status: 'Completed',
      technologies: ['React.js', 'Node.js', 'PostgreSQL'],
      description:
        'Web portal enabling students to search catalog availability and manage book reservations.',
      keyFeatures: [
        'Implemented keyword filtering across book titles, authors, and subjects.',
      ],
      contributions: [],
      achievements: [],
      githubUrl: 'https://github.com/aarav-sample/library-portal',
      liveUrl: '',
    },
  ],
  certifications: [
    {
      id: 'sample_crt_1',
      name: 'Responsive Web Design Certificate',
      issuingOrganization: 'Open Web Academy',
      issueDate: '2022-05',
      expirationDate: '',
      doesNotExpire: true,
      credentialId: 'OWA-2022-419',
      credentialUrl: '',
      showCredentialId: false,
      description: '',
    },
  ],
  skippedSections: {
    education: false,
    workExperience: false,
    skills: false,
    projects: false,
    certifications: false,
  },
};
