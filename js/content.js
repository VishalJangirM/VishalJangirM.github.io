/* ─────────────────────────────────────────────────────────────
   THIS IS THE ONLY FILE TO EDIT WHEN SOMETHING CHANGES.
   Add, remove or reorder items and the site rebuilds itself.
   If a list is empty ( [] ), its section and menu link disappear.
   guesses are the words the headline tries, in gold, before it returns to the real one.
   ───────────────────────────────────────────────────────────── */
export default {
  name: 'Vishal Jangir M',
  tagline: 'I turn messy data into answers.', guesses: ['charts', 'insights'],
  role: 'Data analyst and AI developer in Bengaluru, with two AI internships, three main projects and one research paper.',
  resume: { file: 'files/Vishal-Jangir-M-Resume.pdf', image: 'images/resume.jpg' },   // to update: replace both files. Empty ( null ): the button leads to Contact.
  email: 'vishaljangir.mca@gmail.com',
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/vishaljangirm/' },
    { label: 'GitHub', url: 'https://github.com/VishalJangirM' },
  ],

  // Short notes beside each section in the phone menu
  menuNotes: { about: 'Who I am', education: 'MCA and BCA', experience: '2 internships', skills: 'Python, SQL, BI', certificates: '8 earned', projects: 'AI and sales', research: 'Explainable AI', contact: 'Say hello' },

  // The sentence and short text at the top of each page. Keep sentences short: two lines at most.
  // The order of the pages is set in main.js, because each one is a move in the same game.
  sections: {
    about: { title: 'I like finding the pattern.', guesses: ['outlier', 'answer'],
      text: ["I'm an MCA student who builds tools that make data useful, from a sales dashboard to an app that checks whether AI got the answer right.", "I'm looking for entry-level work in data analytics, data engineering and AI."] },
    education: { title: 'From BCA to MCA.' },
    experience: { title: 'Two internships, one working app.' },
    skills: { title: 'Tools I use on real projects.' },
    certificates: { title: 'Eight certificates in thirteen months.', text: ['From Microsoft, Qlik, ITS, freeCodeCamp and Infosys. Select one to see it.'] },
    projects: { title: 'Three projects, start to finish.' },
    research: { title: 'I asked AI to explain itself.', text: ['I presented a paper on explainable AI for clinical decision support at the Student Research Symposium in September 2026.', 'When AI helps make a medical decision, the reason matters as much as the answer.'] },
  },

  // Optional: note is an extra line, marks is a row of small results. Add the next semester at the end of marks.
  education: [
    { title: 'Master of Computer Applications', place: 'Kristu Jayanti (Deemed to be University)', date: '2025 to 2027 (expected)', marks: [['Semester 1', '72.15%'], ['Semester 2', '77.38%'], ['Semester 3', '81.87%']] },
    { title: 'Bachelor of Computer Applications', place: 'East Point College of Higher Education, Bengaluru North University', date: '2024', note: 'CGPA 8.47, First Class Exemplary' },
  ],

  // certificate is the id of a picture in allCertificates below
  experience: [
    { title: 'Artificial Intelligence Intern', place: 'Edunet Foundation with AICTE', date: 'May to June 2026', certificate: 'internship-edunet',
      text: 'Built AI Study Buddy in six weeks, including the Python pipelines that extract, clean and check the text.' },
    { title: 'AI and Machine Learning Intern', place: 'Inventeron Technologies', date: 'May to June 2024', certificate: 'internship-inventeron' },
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
     story: the full page behind "Read more". Each block has a title and one of: text, list, flow (steps), facts (number and label), chart, note.
     shape: used when there is no image. Choose from: documents, network, pulse, series, wave, crowd, bars */
  projects: [
    { title: 'AI Study Buddy', image: 'images/study-buddy.jpg', tags: ['Python', 'Streamlit', 'Gemini', 'FAISS', 'OCR'],
      story: { lead: 'Upload what you need to study, and it becomes notes, quizzes and a tutor that has read the same material.', blocks: [
        { title: 'The problem', text: 'Long documents and hour-long lectures are slow to revise from. Students often write notes by hand before they can even start learning.' },
        { title: 'What it does', list: [['PDF analyzer', 'Reads a document and writes a summary, questions, quizzes and flashcards.'], ['Visual notes', 'Pulls the text out of photos of notes with OCR.'], ['Video lectures', 'Fetches the transcript of a YouTube lecture and condenses it.'], ['AI tutor', 'Answers questions from the uploaded material.'], ['Exam simulator', 'Writes quizzes for self-testing.'], ['Study analytics', 'Tracks what was studied and shows progress.']] },
        { title: 'How it works', flow: [['Input', 'PDF, image or YouTube link'], ['Extract', 'Text, OCR or transcript'], ['Split', 'Small overlapping passages'], ['Embed', 'Sentence Transformers, stored in FAISS'], ['Retrieve', 'The passages closest to the question'], ['Answer', 'Gemini writes it from those passages']] },
        { title: 'Where it came from', text: 'I built it during my six-week AI internship with Edunet Foundation, AICTE and IBM SkillsBuild in 2026.' },
      ] },
      text: 'Turns PDFs, images and YouTube lectures into summaries, quizzes and flashcards, then answers questions about them.',
      demo: 'https://aicte-batch1-internship-may-2026---ai-powered-study-buddy-git.streamlit.app/', code: 'https://github.com/VishalJangirM/Ai-Powered-Study-Buddy' },
    { title: 'RAGBench', animation: 'rag', image: 'images/ragbench.jpg', tags: ['Python', 'FastAPI', 'React', 'FAISS'],
      story: { lead: 'AI answers can sound right and still be wrong. RAGBench measures how often, and shows why.', blocks: [
        { title: 'The problem', text: 'When an AI answers from your documents, a wrong answer has two possible causes: it found the wrong passage, or it misread the right one. Without measuring both, you are guessing at the fix.' },
        { title: 'How it works', flow: [['Upload', 'PDF, Word, text or Markdown'], ['Split', 'Passages of a size you choose'], ['Index', 'Vectors stored in FAISS'], ['Ask', 'Questions with known answers'], ['Score', 'Search and answer, separately'], ['Compare', 'Runs side by side']] },
        { title: 'What it measures', list: [['Did it find the right passage?', 'Recall, precision and ranking quality of the search.'], ['Is the answer correct?', 'Compared with the expected answer.'], ['Is it faithful?', 'How much of the answer is supported by the passages it used.'], ['What did it cost?', 'Response time and tokens for every question.']] },
        { title: 'Inside the app', list: [['Playground', 'Ask a question and inspect the passages behind the answer.'], ['Experiments', 'Change one setting and compare the runs.'], ['Failure analysis', 'Lists the weak answers so they can be fixed.'], ['Datasets', 'Create or import your own test questions.']] },
      ] },
      text: 'Catches AI when it gets the answer wrong. It asks questions with known answers and shows which passage was used.',
      code: 'https://github.com/VishalJangirM/Rag-workbench' },
    { title: 'Sales analysis', shape: 'series', tags: ['MySQL', 'Power BI', 'Excel'],
      story: { lead: 'From 25,000+ raw sales records to one dashboard that shows where the money comes from.', blocks: [
        { title: 'The numbers', facts: [['25,000+', 'sales records'], ['5,000+', 'orders'], ['4', 'regions'], ['8', 'product categories']] },
        { title: 'What I found', chart: 'sales' },
        { title: 'How I did it', flow: [['Join', 'Tables combined in MySQL'], ['Summarise', 'CTEs, subqueries and totals'], ['Compare', 'By region and category'], ['Show', '6 KPIs in Power BI']] },
        { title: 'What it is for', text: 'It shows which regions lead, and flags the product categories where sales are falling so they can be improved.' },
      ] },
      text: 'Traced $1.2M in revenue through 25,000+ records, and found the top regions behind 38% of it.' },
  ],
  // Smaller projects. chart is the interactive chart shown for each: medical, views, sea or incomes
  moreProjects: [
    { title: 'Medical data', chart: 'medical', url: 'https://github.com/VishalJangirM/medical-data-visualizer' },
    { title: 'Page views', chart: 'views', url: 'https://github.com/VishalJangirM/page-view-time-series-visualizer' },
    { title: 'Sea level', chart: 'sea', url: 'https://github.com/VishalJangirM/sea-level-predictor' },
    { title: 'Demographics', chart: 'incomes', url: 'https://github.com/VishalJangirM/demographic-data-analyzer' },
  ],

  // Where each skill was used. The names must match the project titles above. "Smaller projects" covers the rest.
  skillProof: {
    'Python': ['AI Study Buddy', 'RAGBench', 'Smaller projects'], 'SQL': ['Sales analysis'], 'Pandas': ['AI Study Buddy', 'Smaller projects'], 'NumPy': ['AI Study Buddy', 'RAGBench', 'Smaller projects'],
    'Power BI': ['Sales analysis'], 'Excel': ['Sales analysis'], 'Matplotlib': ['Smaller projects'], 'Seaborn': ['Smaller projects'],
    'RAG': ['AI Study Buddy', 'RAGBench'], 'FAISS': ['AI Study Buddy', 'RAGBench'], 'Streamlit': ['AI Study Buddy'], 'FastAPI': ['RAGBench'], 'React': ['RAGBench'],
  },

  // The main ones, shown on the Certificates screen. id points to the full list below.
  certificates: [
    { id: 'azure', title: 'Microsoft Azure' },
    { id: 'power-platform', title: 'Power Platform' },
    { id: 'its-data-analytics', title: 'Data Analytics' },
  ],
  // Every certificate, newest first. The picture is images/certificates/ID.jpg
  allCertificates: [
    { id: 'internship-edunet', title: 'Artificial Intelligence internship', place: 'Edunet Foundation and AICTE', date: 'May to June 2026', group: 'Internships and research' },
    { id: 'internship-inventeron', title: 'AI and Machine Learning internship', place: 'Inventeron Technologies', date: 'May to June 2024', group: 'Internships and research' },
    { id: 'research-paper', title: 'Research paper presented', place: 'Student Research Symposium, Kristu Jayanti', date: 'September 2026', group: 'Internships and research' },
    { id: 'infosys-devops', title: 'Professional DevOps', place: 'Infosys Springboard', date: 'October 2026', group: 'October 2026', url: 'https://github.com/VishalJangirM/Certificates/blob/main/Infosys_DevOps.pdf' },
    { id: 'infosys-mobile', title: 'Mobile Development with Android', place: 'Infosys Springboard', date: 'October 2026', group: 'October 2026', url: 'https://github.com/VishalJangirM/Certificates/blob/main/Infosys_Mobile_Application_Development.pdf' },
    { id: 'freecodecamp', title: 'Data Analysis with Python', place: 'freeCodeCamp', date: 'March 2026', group: 'March 2026', url: 'https://github.com/VishalJangirM/Certificates/blob/main/freecodecamp.org_Data-Analysis-with-Python.pdf' },
    { id: 'qlik', title: 'Qlik Data Analytics', place: 'Qlik', date: 'March 2026', group: 'March 2026', url: 'https://github.com/VishalJangirM/Certificates/blob/main/Qlik_Data_Analytics.pdf' },
    { id: 'power-platform', title: 'Power Platform Fundamentals', place: 'Microsoft Certified', date: 'March 2026', group: 'March 2026', url: 'https://github.com/VishalJangirM/Certificates/blob/main/Microsoft_Power_Platform_Fundamentals.pdf' },
    { id: 'its-data-analytics', title: 'Data Analytics', place: 'Information Technology Specialist', date: 'March 2026', group: 'March 2026', url: 'https://github.com/VishalJangirM/Certificates/blob/main/ITS_Data_Analytics.pdf' },
    { id: 'infosys-java', title: 'Java Programming Fundamentals', place: 'Infosys Springboard', date: 'October 2025', group: 'September and October 2025', url: 'https://github.com/VishalJangirM/Certificates/blob/main/Infosys_Java_Fundamentals.pdf' },
    { id: 'azure', title: 'Azure Fundamentals', place: 'Microsoft Certified', date: 'September 2025', group: 'September and October 2025', url: 'https://github.com/VishalJangirM/Certificates/blob/main/Microsoft_Azure_Fundamentals.pdf' },
  ],

  contact: { title: 'Checkmate. Your move.', guesses: ['data', 'team'], text: 'Have a role, a project or a messy dataset? Send me a message.' },
};
