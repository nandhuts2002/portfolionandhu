/**
 * All the words, links and numbers shown in the experience live here.
 * Items marked EDIT are placeholders or drafted copy — replace them with your own.
 */

export const profile = {
  name: 'NANDHU T S',
  role: 'FULL STACK DEVELOPER',
  tagline: 'Turning imagination into digital reality.',
  manifesto: 'I don’t follow the digital world. I create my own.',
  intro: 'I’m a developer who transforms complex ideas into meaningful digital experiences.',
  location: 'Kerala, India',
  email: 'nandhunandhuts@gmail.com',
  linkedin: 'https://linkedin.com/in/nandhu-ts-59a7a6327',
  github: 'https://github.com/nandhuts2002',
  resume: '/Nandhu_TS_Resume.pdf',
}

export interface Tech {
  name: string
  /** short descriptor shown on hover */
  blurb: string
  /** how long / how deep — EDIT these to match reality */
  experience: string
  /** 0–100, drives the proficiency meter — EDIT */
  level: number
  /** brand colour of the planet */
  color: string
  /** secondary colour of the planet */
  color2: string
  orbit: number
  speed: number
  size: number
  tilt: number
  phase: number
  kind: number
}

export const techs: Tech[] = [
  { name: 'Node.js', blurb: 'Event-driven servers & APIs that stay fast under load.', experience: '2+ years', level: 88, color: '#5fbf3f', color2: '#143d12', orbit: 13, speed: 0.34, size: 1.5, tilt: 0.05, phase: 0.2, kind: 0 },
  { name: 'React', blurb: 'Component-driven interfaces, from design systems to dashboards.', experience: '3+ years', level: 94, color: '#61dafb', color2: '#0a2c55', orbit: 18, speed: 0.28, size: 2.1, tilt: -0.08, phase: 2.4, kind: 1 },
  { name: 'Vue.js', blurb: 'Elegant reactive UIs with the Composition API.', experience: '2 years', level: 82, color: '#42d392', color2: '#14323c', orbit: 23.5, speed: 0.22, size: 1.8, tilt: 0.1, phase: 4.1, kind: 2 },
  { name: 'Flutter', blurb: 'One codebase, native-feeling apps on every screen.', experience: '1+ year', level: 74, color: '#3fb6ff', color2: '#0a1f6e', orbit: 29, speed: 0.18, size: 1.7, tilt: -0.04, phase: 5.5, kind: 3 },
  { name: 'MongoDB', blurb: 'Flexible document models with indexes that actually help.', experience: '2+ years', level: 86, color: '#2bd46b', color2: '#0b2a1c', orbit: 34.5, speed: 0.15, size: 2.0, tilt: 0.07, phase: 1.1, kind: 4 },
  { name: 'Express', blurb: 'Minimal, battle-tested REST backends.', experience: '2+ years', level: 90, color: '#d8d8e0', color2: '#2b2b36', orbit: 40, speed: 0.12, size: 2.4, tilt: -0.1, phase: 3.3, kind: 5 },
  { name: 'JavaScript', blurb: 'The language of the web — closures, async and everything between.', experience: '3+ years', level: 95, color: '#ffd23f', color2: '#4a2e00', orbit: 45.5, speed: 0.1, size: 2.2, tilt: 0.06, phase: 5.0, kind: 6 },
  { name: 'TypeScript', blurb: 'Type-safe foundations for code that scales.', experience: '2 years', level: 84, color: '#3b82f6', color2: '#0c1840', orbit: 51, speed: 0.085, size: 2.3, tilt: -0.05, phase: 0.7, kind: 7 },
]

export interface Project {
  id: 'fithub' | 'bus' | 'train'
  index: string
  name: string
  kind: string
  description: string
  points: string[]
  stack: string[]
  /** optional live / repo link — shown as a quiet text link when set */
  url: string
}

// From the résumé. Add a `url` to any project to show a link.
export const projects: Project[] = [
  {
    id: 'fithub',
    index: '01',
    name: 'FitHub',
    kind: 'Integrated fitness platform',
    description: 'A fitness platform that coaches your form in real time — MoveNet tracks your skeleton and joint angles live and answers with instant audio-visual feedback.',
    points: ['Flask REST APIs for auth, tracking and workouts', 'KNN-based personalised workout recommendations'],
    stack: ['Python', 'React', 'MongoDB', 'MoveNet'],
    url: '',
  },
  {
    id: 'bus',
    index: '02',
    name: 'Bus Ticket Booking',
    kind: 'Full stack booking system',
    description: 'A complete booking platform with a dynamic seat-selection UI, a backend booking workflow and payment validation.',
    points: ['Optimised SQL for seat availability and transactions', 'Every booking path functionally tested'],
    stack: ['PHP', 'MySQL', 'JavaScript'],
    url: '',
  },
  {
    id: 'train',
    index: '03',
    name: 'Train Ticket & Food',
    kind: 'Full stack booking app',
    description: 'Live train tracking, seat reservation and in-journey food ordering — all in one app.',
    points: ['SQLite data persistence', 'End-to-end user flows covered'],
    stack: ['Python', 'Flask', 'SQLite'],
    url: '',
  },
]

export const alsoBuilt = [
  { name: 'Library Management System', meta: 'PHP · MySQL — CRUD, session auth, role-based access' },
  { name: 'Fall Detection for Elders', meta: 'IoT · Python · OpenCV — real-time sensor-fusion alerts' },
]

export interface Milestone {
  when: string
  title: string
  org: string
  points: string[]
}

export const milestones: Milestone[] = [
  {
    when: '2020 — 2023',
    title: 'BCA — Foundations',
    org: 'St. George’s College, Aruvithura',
    points: ['Learned to think in systems: data structures, databases and the web.', 'Shipped the first full-stack projects.'],
  },
  {
    when: '2023',
    title: 'Cyber Security Intern',
    org: 'Wahy Lab Solutions, Ernakulam',
    points: ['Vulnerability assessments, firewall testing and traffic analysis.', 'Hands-on with the OWASP Top 10 and written audit reports.'],
  },
  {
    when: '2024 — 2026',
    title: 'MCA — Advanced Engineering',
    org: 'Amal Jyothi College of Engineering',
    points: ['CGPA 8.36 / 10.', 'Principal’s Honours Award for academic excellence, 2024–25.'],
  },
  {
    when: 'NOW',
    title: 'Full Stack Developer',
    org: 'Leopard Tech Labs', // EDIT achievements below
    points: ['Building and shipping production web products end to end.', 'Designing REST APIs, database models and polished front ends.'],
  },
]
