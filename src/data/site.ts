/** Site-wide copy and links. Edit text here without touching components. */
export const site = {
  name: 'Rakshitha Murthy',
  firstName: 'Rakshitha',
  lastName: 'Murthy',
  role: 'Frontend engineer & painter',
  location: 'Bengaluru',
  intro:
    "I build accessible, fast web interfaces with React, TypeScript and Angular, and I've spent 4.5+ years doing it for teams in healthcare, education and industrial automation. Off the screen I paint, and I think both crafts come down to the same thing: care for detail, colour and how things feel.",
  email: 'murthy.rakshitha22@gmail.com',
  linkedin: 'https://www.linkedin.com/in/rakshitha-murthy-092390194/',
  resume: '/Rakshitha_Murthy_SDE3.pdf',
  closingLine: "Let's make something thoughtful.",
  contactLede: 'Say hello, about interfaces or about paint.',
};

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'companies', label: 'Companies' },
  { id: 'stack', label: 'Tech stack' },
  { id: 'paintings', label: 'Paintings' },
  { id: 'canvas', label: 'Your turn' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof sections)[number]['id'];
