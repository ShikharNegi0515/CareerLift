export interface SeoCategoryConfig {
  slug: string;
  title: string;
  role: string;
  keyword: string;
  category: string;
  description: string;
  h1: string;
  subheading: string;
  avgSalary: string;
  popularSkills: string[];
  faqs: { question: string; answer: string }[];
}

export const SEO_ROLES: Record<string, SeoCategoryConfig> = {
  'react-developer': {
    slug: 'react-developer',
    title: 'React Developer Jobs',
    role: 'React Developer',
    keyword: 'React',
    category: 'Frontend',
    description: 'Find verified React developer jobs with upfront salaries. Browse Next.js, TypeScript, and React frontend roles at top US tech companies.',
    avgSalary: '$115,000 - $165,000',
    h1: 'Verified React Developer Jobs',
    subheading: 'Browse active React, Next.js, and TypeScript frontend roles with upfront compensation transparency and direct hiring team access.',
    popularSkills: ['React.js', 'Next.js', 'TypeScript', 'Redux / Zustand', 'Tailwind CSS', 'REST / GraphQL'],
    faqs: [
      {
        question: 'What is the average salary for a React Developer on CareerLift?',
        answer: 'React developers in verified US & remote roles earn between $110,000 and $175,000 annually, depending on experience with Next.js, TypeScript, and state architecture.'
      },
      {
        question: 'Can I apply for React developer jobs without creating an account?',
        answer: 'Yes! CareerLift offers instant guest apply with resume upload, or 1-click priority apply with your verified profile.'
      }
    ]
  },
  'frontend-engineer': {
    slug: 'frontend-engineer',
    title: 'Frontend Engineer Jobs',
    role: 'Frontend Engineer',
    keyword: 'Frontend',
    category: 'Frontend',
    description: 'Browse high-impact frontend engineer jobs at modern tech companies. React, TypeScript, and performance-focused UI roles with transparent salaries.',
    avgSalary: '$120,000 - $170,000',
    h1: 'Top Frontend Engineer Jobs (Remote & On-Site)',
    subheading: 'High-impact frontend engineering roles building modern, responsive, and performant web interfaces with modern JavaScript & React ecosystems.',
    popularSkills: ['JavaScript (ES6+)', 'TypeScript', 'React / Vue', 'CSS Architecture', 'Web Performance', 'Micro-frontends'],
    faqs: [
      {
        question: 'What skills are most in-demand for Frontend Engineers today?',
        answer: 'Modern teams heavily prioritize TypeScript, component systems, server-side rendering (SSR), and web performance optimization.'
      }
    ]
  },
  'backend-engineer': {
    slug: 'backend-engineer',
    title: 'Backend Engineer Jobs',
    role: 'Backend Engineer',
    keyword: 'Backend',
    category: 'Backend',
    description: 'Find verified backend engineer jobs with upfront compensation. Node.js, Go, Python, and distributed systems roles at high-growth startups.',
    avgSalary: '$130,000 - $185,000',
    h1: 'Verified Backend Engineer Jobs',
    subheading: 'Scale mission-critical APIs, distributed microservices, and high-throughput data pipelines at top tech startups and scaleups.',
    popularSkills: ['Node.js', 'NestJS', 'Go', 'Python', 'PostgreSQL', 'Docker', 'Kubernetes'],
    faqs: [
      {
        question: 'Which backend tech stacks have the highest demand on CareerLift?',
        answer: 'Node.js/NestJS, Go (Golang), and Python with PostgreSQL or distributed event-driven architectures (Kafka, Redis) lead demand.'
      }
    ]
  },
  'full-stack-engineer': {
    slug: 'full-stack-engineer',
    title: 'Full Stack Engineer Jobs',
    role: 'Full Stack Engineer',
    keyword: 'Full Stack',
    category: 'Full Stack',
    description: 'Explore full-stack engineer opportunities with verified salaries. End-to-end product roles using React, Node.js, TypeScript, and cloud infrastructure.',
    avgSalary: '$125,000 - $180,000',
    h1: 'Full Stack Software Engineer Opportunities',
    subheading: 'End-to-end product engineering roles owning modern web apps from database architecture to smooth frontend user experiences.',
    popularSkills: ['React / Next.js', 'Node.js', 'TypeScript', 'PostgreSQL', 'Cloud Infrastructure', 'CI/CD'],
    faqs: [
      {
        question: 'What does a full-stack engineer compensation package look like?',
        answer: 'Full-stack software engineers typically command $125k to $180k base salary with significant equity upside at venture-backed companies.'
      }
    ]
  },
  'ai-engineer': {
    slug: 'ai-engineer',
    title: 'AI & Machine Learning Engineer Jobs',
    role: 'AI Engineer',
    keyword: 'AI',
    category: 'AI / ML',
    description: 'Browse AI and ML engineer jobs paying $150k–$220k+. LLM, RAG pipelines, and generative AI roles at pioneering companies with verified compensation.',
    avgSalary: '$150,000 - $220,000',
    h1: 'AI & Generative AI Engineer Jobs (High Salary)',
    subheading: 'Work on LLM orchestration, fine-tuning, RAG pipelines, and cutting-edge machine learning systems at pioneering AI companies.',
    popularSkills: ['Python', 'PyTorch', 'LangChain / LlamaIndex', 'Vector DBs', 'LLM Fine-tuning', 'FastAPI'],
    faqs: [
      {
        question: 'What is the compensation benchmark for AI engineers in 2026?',
        answer: 'AI and ML practitioners command top of market compensation, frequently exceeding $160,000 to $220,000+ base with competitive equity.'
      }
    ]
  },
  'devops-engineer': {
    slug: 'devops-engineer',
    title: 'DevOps & Site Reliability Engineer (SRE) Jobs',
    role: 'DevOps Engineer',
    keyword: 'DevOps',
    category: 'DevOps',
    description: 'Discover DevOps and SRE jobs with upfront salaries. AWS, Kubernetes, Terraform, and CI/CD infrastructure roles at remote-first tech companies.',
    avgSalary: '$135,000 - $190,000',
    h1: 'DevOps & Cloud Infrastructure Jobs',
    subheading: 'Lead cloud architectures, Terraform IaC, Kubernetes clusters, and automated continuous delivery pipelines with 99.99% uptime.',
    popularSkills: ['AWS / GCP / Azure', 'Kubernetes', 'Docker', 'Terraform', 'CI/CD Pipelines', 'Prometheus / Grafana'],
    faqs: [
      {
        question: 'Are most DevOps positions remote-friendly on CareerLift?',
        answer: 'Over 80% of verified DevOps and Cloud Engineering positions offer 100% remote work flexibility with asynchronous culture.'
      }
    ]
  },
  'python-developer': {
    slug: 'python-developer',
    title: 'Python Developer Jobs',
    role: 'Python Developer',
    keyword: 'Python',
    category: 'Backend',
    description: 'Find Python developer jobs with verified salaries. FastAPI, Django, and data engineering roles at fintech, AI, and SaaS companies nationwide.',
    avgSalary: '$120,000 - $175,000',
    h1: 'Python Developer Jobs & Backend Engineering',
    subheading: 'Build scalable web backends, data engineering frameworks, and automation scripts with Python, Django, FastAPI, and Flask.',
    popularSkills: ['Python 3.12+', 'FastAPI', 'Django', 'PostgreSQL', 'Redis', 'Celery', 'Docker'],
    faqs: [
      {
        question: 'What industries hire the most Python developers?',
        answer: 'Fintech, AI startups, Healthtech, and SaaS platforms are the largest employers of Python engineers.'
      }
    ]
  },
  'node-developer': {
    slug: 'node-developer',
    title: 'Node.js Developer Jobs',
    role: 'Node.js Developer',
    keyword: 'Node',
    category: 'Backend',
    description: 'Browse Node.js developer jobs with transparent compensation. Event-driven microservices, GraphQL API, and real-time backend roles at top startups.',
    avgSalary: '$120,000 - $170,000',
    h1: 'Node.js & TypeScript Backend Developer Jobs',
    subheading: 'Craft high-performance event-driven microservices, GraphQL APIs, and real-time backend systems with Node.js and TypeScript.',
    popularSkills: ['Node.js', 'Express', 'NestJS', 'TypeScript', 'MongoDB / Postgres', 'WebSockets'],
    faqs: [
      {
        question: 'Why choose Node.js backend roles?',
        answer: 'Node.js offers unrivaled full-stack TypeScript synergy, large module ecosystems, and high-velocity shipping cycles.'
      }
    ]
  }
};

export const SEO_LOCATIONS: Record<string, { name: string; slug: string; region: string; description: string }> = {
  'remote': {
    name: 'Remote',
    slug: 'remote',
    region: 'Global / US Timezones',
    description: 'Work from anywhere with top tech startups offering flexible hours, home office stipends, and competitive salaries.'
  },
  'san-francisco': {
    name: 'San Francisco, CA',
    slug: 'san-francisco',
    region: 'Silicon Valley / Bay Area',
    description: 'The epicenter of AI breakthroughs, venture funding, and high-impact engineering careers.'
  },
  'new-york': {
    name: 'New York, NY',
    slug: 'new-york',
    region: 'East Coast Tech Hub',
    description: 'Vibrant tech ecosystem blending fintech, enterprise SaaS, consumer tech, and media innovation.'
  },
  'austin': {
    name: 'Austin, TX',
    slug: 'austin',
    region: 'Texas Silicon Hills',
    description: 'High-growth tech hub with favorable tax advantages, incredible quality of life, and top engineering talent.'
  },
  'seattle': {
    name: 'Seattle, WA',
    slug: 'seattle',
    region: 'Pacific Northwest',
    description: 'Major cloud computing and enterprise headquarters featuring Amazon, Microsoft, and innovative startups.'
  },
  'chicago': {
    name: 'Chicago, IL',
    slug: 'chicago',
    region: 'Midwest Hub',
    description: 'Pioneering algorithmic trading, logistics tech, and enterprise software engineering centers.'
  }
};

