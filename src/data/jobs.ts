export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  remote: 'remote' | 'hybrid' | 'onsite';
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship';
  experienceLevel: 'junior' | 'mid' | 'senior' | 'lead';
  tags: string[];
  salaryRange: [number, number];
  postedAt: string;
  description: string;
  responsibilities: string[];
};

export const jobs: Job[] = [
  {
    id: 'job-1',
    title: 'Senior Frontend Engineer',
    company: 'Orbital Systems',
    location: 'San Francisco, CA',
    remote: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'senior',
    tags: ['React', 'TypeScript', 'Design Systems', 'UI/UX'],
    salaryRange: [180000, 220000],
    postedAt: '2024-05-26',
    description:
      'Lead the development of customer-facing dashboards and design system components for enterprise clients.',
    responsibilities: [
      'Own the frontend architecture for mission-critical applications',
      'Collaborate with product and design to deliver intuitive experiences',
      'Mentor a distributed team of frontend engineers',
    ],
  },
  {
    id: 'job-2',
    title: 'Machine Learning Engineer',
    company: 'Helix Labs',
    location: 'New York, NY',
    remote: 'remote',
    employmentType: 'full-time',
    experienceLevel: 'mid',
    tags: ['Python', 'TensorFlow', 'MLOps', 'AWS'],
    salaryRange: [160000, 195000],
    postedAt: '2024-05-24',
    description:
      'Build and deploy ML pipelines powering recommendation systems used by millions of users worldwide.',
    responsibilities: [
      'Design, train, and evaluate ML models in production',
      'Partner with data engineering to operationalize datasets',
      'Establish monitoring and alerting for model performance',
    ],
  },
  {
    id: 'job-3',
    title: 'Staff Product Designer',
    company: 'Beacon',
    location: 'Remote - North America',
    remote: 'remote',
    employmentType: 'full-time',
    experienceLevel: 'senior',
    tags: ['Product Design', 'User Research', 'Figma', 'Systems Thinking'],
    salaryRange: [150000, 180000],
    postedAt: '2024-05-28',
    description:
      'Drive end-to-end product design for Beacon’s next-generation collaboration platform.',
    responsibilities: [
      'Create frameworks to align product strategy with user journeys',
      'Prototype high-fidelity concepts and run usability testing',
      'Partner with engineering to ensure pixel-perfect delivery',
    ],
  },
  {
    id: 'job-4',
    title: 'Full Stack Developer',
    company: 'Momentum Finance',
    location: 'Austin, TX',
    remote: 'onsite',
    employmentType: 'full-time',
    experienceLevel: 'mid',
    tags: ['Node.js', 'React', 'GraphQL', 'PostgreSQL'],
    salaryRange: [140000, 175000],
    postedAt: '2024-05-20',
    description:
      'Deliver the next iteration of Momentum’s credit underwriting platform with end-to-end ownership.',
    responsibilities: [
      'Build scalable APIs that power partner integrations',
      'Implement responsive, accessible frontends',
      'Optimize database schemas for high-throughput workloads',
    ],
  },
  {
    id: 'job-5',
    title: 'Growth Marketing Manager',
    company: 'Nova',
    location: 'Chicago, IL',
    remote: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'mid',
    tags: ['Lifecycle Marketing', 'Experimentation', 'Analytics', 'GTM'],
    salaryRange: [120000, 145000],
    postedAt: '2024-05-22',
    description:
      'Own acquisition and lifecycle programs across multiple channels for Nova’s SaaS portfolio.',
    responsibilities: [
      'Design experiments that drive activation and retention',
      'Partner with data to build self-serve dashboards',
      'Lead cross-functional GTM initiatives',
    ],
  },
  {
    id: 'job-6',
    title: 'DevOps Engineer',
    company: 'Pulse Industries',
    location: 'Seattle, WA',
    remote: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'senior',
    tags: ['Kubernetes', 'Terraform', 'CI/CD', 'GCP'],
    salaryRange: [170000, 200000],
    postedAt: '2024-05-18',
    description:
      'Scale infrastructure and automation for a high-growth health tech platform.',
    responsibilities: [
      'Develop infrastructure as code for multi-region deployments',
      'Implement observability and incident response improvements',
      'Collaborate with security to harden production environments',
    ],
  },
  {
    id: 'job-7',
    title: 'Data Analyst',
    company: 'Storyline',
    location: 'Remote - US & Canada',
    remote: 'remote',
    employmentType: 'full-time',
    experienceLevel: 'junior',
    tags: ['SQL', 'dbt', 'Looker', 'Python'],
    salaryRange: [95000, 120000],
    postedAt: '2024-05-25',
    description:
      'Transform customer engagement data into actionable insights for the Storyline product team.',
    responsibilities: [
      'Model datasets and maintain dbt pipelines',
      'Design dashboards for stakeholder reporting',
      'Investigate anomalies and communicate findings',
    ],
  },
  {
    id: 'job-8',
    title: 'Android Engineer',
    company: 'Summit',
    location: 'Denver, CO',
    remote: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'mid',
    tags: ['Kotlin', 'Jetpack Compose', 'CI/CD', 'Mobile Architecture'],
    salaryRange: [135000, 165000],
    postedAt: '2024-05-23',
    description:
      'Deliver high-quality Android experiences for Summit’s outdoor adventure platform.',
    responsibilities: [
      'Build performant features with Jetpack Compose',
      'Collaborate with API teams to define mobile contracts',
      'Improve CI pipelines to accelerate release cadence',
    ],
  },
  {
    id: 'job-9',
    title: 'Backend Engineer',
    company: 'Atlas Robotics',
    location: 'Boston, MA',
    remote: 'onsite',
    employmentType: 'full-time',
    experienceLevel: 'senior',
    tags: ['Go', 'Microservices', 'Distributed Systems', 'Kafka'],
    salaryRange: [175000, 205000],
    postedAt: '2024-05-19',
    description:
      'Build the data ingestion backbone that powers Atlas Robotics’ autonomous platforms.',
    responsibilities: [
      'Design resilient services for mission-critical workloads',
      'Implement high-throughput streaming pipelines',
      'Collaborate with hardware teams for integration testing',
    ],
  },
  {
    id: 'job-10',
    title: 'Technical Program Manager',
    company: 'Northwind Energy',
    location: 'Portland, OR',
    remote: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'senior',
    tags: ['Program Management', 'Stakeholder Management', 'Agile', 'Energy'],
    salaryRange: [145000, 175000],
    postedAt: '2024-05-21',
    description:
      'Coordinate cross-functional initiatives that expand Northwind’s renewable energy portfolio.',
    responsibilities: [
      'Drive roadmap alignment across engineering and operations',
      'Partner with finance to manage program budgets',
      'Establish risk mitigation plans and track KPIs',
    ],
  },
];
