/* ─────────────────────────────────────────────────────────────
   THIS IS THE ONLY FILE TO EDIT WHEN SOMETHING CHANGES.
   Add, remove or reorder items and the site rebuilds itself.
   If a list is empty ( [] ), its section and menu link disappear.
   guesses are the words the headline tries, in gold, before it returns to the real one.
   ───────────────────────────────────────────────────────────── */
export default {
  name: 'Vishal Jangir M',
  tagline: 'I turn messy data into answers.', guesses: ['charts', 'insights'],
  role: 'Data analyst and AI developer, Bengaluru',
  resume: { file: 'files/Vishal-Jangir-M-Resume.pdf', image: 'images/resume.jpg' },   // to update: replace both files. Empty ( null ): the button leads to Contact.
  email: 'vishaljangir.mca@gmail.com',
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/vishaljangirm/' },
    { label: 'GitHub', url: 'https://github.com/VishalJangirM' },
  ],

  // Short notes beside each section in the phone menu
  menuNotes: { about: 'Who I am', education: 'MCA and BCA', experience: 'AI intern', skills: 'Python, SQL, BI', projects: 'AI and sales', certificates: '5 earned', contact: 'Say hello' },

  about: {
    title: 'I like finding the pattern.', guesses: ['outlier', 'answer'],
    text: [
      "I'm a Master of Computer Applications student working across data analytics, data engineering and AI.",
      'I enjoy taking raw data, putting everything in its place, and building something people can use with it.',
    ],
  },

  // Optional: note is an extra line, marks is a row of small results. Add the next semester at the end of marks.
  education: [
    { title: 'Master of Computer Applications', place: 'Kristu Jayanti (Deemed to be University)', date: '2025 to 2027 (expected)', marks: [['Semester 1', '72.15%'], ['Semester 2', '77.38%'], ['Semester 3', '81.87%']] },
    { title: 'Bachelor of Computer Applications', place: 'East Point College of Higher Education, Bengaluru North University', date: '2024', note: 'CGPA 8.47, First Class Exemplary' },
  ],

  experience: [
    { title: 'Artificial Intelligence Intern', place: 'Edunet Foundation', date: 'May to June 2026',
      points: ['Built Python pipelines that extract text from PDFs, images and YouTube transcripts.', 'Organized raw information into analysis-ready datasets.', 'Checked data for quality, relevance and consistency.'] },
  ],

  skills: [
    { group: 'Programming', items: ['Python', 'SQL', 'Java', 'C'] },
    { group: 'Data analytics', items: ['Data cleaning', 'Exploratory analysis', 'Statistics', 'Pandas', 'NumPy'] },
    { group: 'Visualization', items: ['Power BI', 'Matplotlib', 'Seaborn', 'Excel'] },
    { group: 'AI and ML', items: ['Scikit-learn', 'Predictive modeling', 'RAG', 'FAISS'] },
    { group: 'Databases', items: ['MySQL', 'MS SQL Server'] },
  ],

  /* The main projects. Keep titles short: they sit under a small picture. Three fit best.
     image: a screenshot of the app, 16 by 10. It is the small picture, and it appears on the 3D laptop.
     animation: 'rag' plays the search story on the laptop: question, matching passages, answer.
     shape: used when there is no image. Choose from: documents, network, pulse, series, wave, crowd, bars */
  projects: [
    { title: 'AI Study Buddy', image: 'images/study-buddy.jpg', tags: ['Python', 'Streamlit', 'Gemini', 'FAISS', 'OCR'],
      text: 'Turns PDFs, images and YouTube lectures into summaries, quizzes and flashcards.',
      points: ['Answers questions from the uploaded material, using RAG.'],
      demo: 'https://aicte-batch1-internship-may-2026---ai-powered-study-buddy-git.streamlit.app/', code: 'https://github.com/VishalJangirM/Ai-Powered-Study-Buddy' },
    { title: 'RAGBench', animation: 'rag', image: 'images/ragbench.jpg', tags: ['Python', 'FastAPI', 'React', 'FAISS'],
      text: 'Tests how well AI answers questions about your own documents.',
      points: ['Shows the passages behind each answer, scores every run and lists the failures.'],
      code: 'https://github.com/VishalJangirM/Rag-workbench' },
    { title: 'Sales analysis', shape: 'series', tags: ['MySQL', 'Power BI', 'Excel'],
      text: 'Studied 25,000+ sales records across 4 regions and 8 product categories.',
      points: ['Found the top regions behind 38% of $1.2M revenue.', 'Built a Power BI dashboard with 6 KPIs.'] },
  ],
  // Smaller projects, shown as links under the main ones
  moreProjects: [
    { title: 'Medical data', url: 'https://github.com/VishalJangirM/medical-data-visualizer' },
    { title: 'Page views', url: 'https://github.com/VishalJangirM/page-view-time-series-visualizer' },
    { title: 'Sea level', url: 'https://github.com/VishalJangirM/sea-level-predictor' },
    { title: 'Demographics', url: 'https://github.com/VishalJangirM/demographic-data-analyzer' },
  ],

  certificates: [
    { title: 'Azure Fundamentals', place: 'Microsoft Certified', date: '2025', url: 'https://github.com/VishalJangirM/Certificates/blob/main/Microsoft_Azure_Fundamentals.pdf' },
    { title: 'Power Platform Fundamentals', place: 'Microsoft Certified', date: '2026', url: 'https://github.com/VishalJangirM/Certificates/blob/main/Microsoft_Power_Platform_Fundamentals.pdf' },
    { title: 'Qlik Data Analytics', place: 'Qlik certification', date: '2026', url: 'https://github.com/VishalJangirM/Certificates/blob/main/Qlik_Data_Analytics.pdf' },
    { title: 'Data Analytics', place: 'Information Technology Specialist (ITS)', date: '2026', url: 'https://github.com/VishalJangirM/Certificates/blob/main/ITS_Data_Analytics.pdf' },
    { title: 'Data Analysis with Python', place: 'freeCodeCamp', date: '2026', url: 'https://github.com/VishalJangirM/Certificates/blob/main/freecodecamp.org_Data-Analysis-with-Python.pdf' },
  ],
  allCertificates: 'https://github.com/VishalJangirM/Certificates',

  contact: { title: 'Your move.', guesses: ['data', 'team'], text: "I'm looking for entry-level work in data analytics, data engineering and AI." },
};
