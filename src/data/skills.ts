export type SkillGroup = { title: string; items: string[] };

export const skills: SkillGroup[] = [
  {
    title: 'Frontend',
    items: [
      'React 18',
      'TypeScript',
      'JavaScript (ES6+)',
      'Angular 15+',
      'RxJS',
      'Redux Toolkit',
      'React Query',
      'HTML5',
      'CSS3',
      'Tailwind CSS',
      'Design Systems',
      'WCAG 2.1',
    ],
  },
  {
    title: 'Backend & APIs',
    items: ['Node.js', 'REST', 'GraphQL', 'Microservices', 'AWS (Lambda, S3, Step Functions, EventBridge)', 'SQL'],
  },
  {
    title: 'Testing & Quality',
    items: ['Jest', 'React Testing Library', 'Storybook'],
  },
  {
    title: 'Build & Tools',
    items: ['Vite', 'Webpack 5', 'Module Federation', 'Nx', 'GitHub Actions', 'Ag Grid', 'Grafana', 'Copilot & Claude Code'],
  },
];
