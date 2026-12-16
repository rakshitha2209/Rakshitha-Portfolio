export type Company = {
  company: string;
  role: string;
  domain: string;
  dates: string;
};

export const companies: Company[] = [
  { company: 'IQVIA', role: 'Software Development Engineer III', domain: 'Healthcare Analytics', dates: 'Sep 2026 – Present' },
  { company: 'Anthology Inc.', role: 'Software Engineer I', domain: 'EdTech SaaS', dates: 'Oct 2024 – Sep 2026' },
  { company: 'Rockwell Automation', role: 'Software Developer', domain: 'Industrial Automation', dates: 'May 2022 – Oct 2024' },
  { company: 'Accenture', role: 'Application Development Associate', domain: 'IT Services', dates: 'Oct 2021 – May 2022' },
];

export const education = {
  degree: 'B.E. Computer Science & Engineering',
  school: 'Global Academy of Technology, Bengaluru',
  years: '2017–2021',
};
