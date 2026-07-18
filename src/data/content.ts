import type { SiteContent } from '@/types'

/**
 * ============================================================
 *  All portfolio text and links live here — edit this file only.
 *  Populated from Muhammad Salman Al Hafizh's CV (July 2026).
 * ============================================================
 */
export const content: SiteContent = {
  name: 'Salman Al Hafizh',
  tagline: 'Software Engineer · Frontend / React & Next.js',

  bio: [
    'Hi, I’m Muhammad Salman Al Hafizh — a software engineer from Garut, Indonesia, specializing in frontend web development. This is my desk; have a look around.',
    'Over the past six years I’ve shipped dozens of production web apps — from banking platforms and insurance systems to NFT stores, festival sites and booking widgets — for clients across Indonesia, Singapore and France.',
  ],

  projects: [
    {
      title: 'OneDash — Superbank',
      description:
        'Unified internal platform replacing legacy Appian workflows at PT Super Bank Indonesia. Built end-to-end features across Customer360, AML Screening, CASA/LOC maintenance, ticketing and bill payment — UI, API integration and business logic for high-risk banking operations.',
      tech: ['Next.js', 'TypeScript', 'REST APIs'],
      links: [],
    },
    {
      title: 'Karafuru NFT Store',
      description:
        'NFT e-commerce web application for the Karafuru collection, built at PT Antikode — one of many client sites I shipped there, alongside XL.CO.ID, Disney Hotstar’s Klub Disney and the WeTheFest festival platforms.',
      tech: ['Next.js', 'React', 'E-commerce'],
      links: [{ label: 'Visit site', url: 'https://karafuru.io' }],
    },
    {
      title: 'Info Lelang — Bank BRI',
      description:
        'Admin web application for managing public auctions at PT Bank Rakyat Indonesia, with real-time auction data, optimized load times and a smooth bidding flow for admins and bidders.',
      tech: ['Next.js', 'Performance', 'Realtime data'],
      links: [{ label: 'Visit site', url: 'https://infolelang.bri.co.id' }],
    },
  ],

  skills: [
    { name: 'Languages', skills: ['TypeScript', 'JavaScript', 'Java', 'PHP', 'SQL'] },
    { name: 'Frontend', skills: ['React', 'Next.js', 'Remix', 'Gatsby', 'Vue / Nuxt', 'Three.js / R3F'] },
    { name: 'Backend & Data', skills: ['Node', 'MySQL', 'REST APIs'] },
    { name: 'Practices', skills: ['Agile / Scrum', 'Git', 'OOP', 'Unit testing', 'ESLint'] },
  ],

  experience: [
    {
      role: 'Fullstack Engineer',
      company: 'PT Super Bank Indonesia',
      period: 'Apr 2025 — Apr 2026',
      points: [
        'Designed and built OneDash, a unified internal platform replacing legacy Appian workflows.',
        'Delivered end-to-end features across Customer360, AML Screening, CASA/LOC, ticketing and bill payment.',
        'Ensured consistency, security and stability across high-risk banking operations.',
      ],
    },
    {
      role: 'Frontend Developer',
      company: 'PT Bank Rakyat Indonesia Tbk',
      period: 'May 2023 — Dec 2025',
      points: [
        'Built and maintained the Info Lelang auction admin platform with Next.js.',
        'Integrated real-time auction data and optimized frontend performance.',
      ],
    },
    {
      role: 'Frontend Developer',
      company: 'PT. Bina Rancang Wasisa',
      period: 'Sep 2022 — Present',
      points: [
        'Shipped nine production web apps including Setir Kanan, Ramayana, WhatsApp Omnichannel and Acc One.',
        'Primary stack: React and Next.js.',
      ],
    },
    {
      role: 'Frontend Developer',
      company: 'HoPleisure — Vincennes, France',
      period: 'Nov 2024 — Apr 2025',
      points: [
        'Built the embeddable HoPleisure booking widget with a focus on performance and cross-browser support.',
        'Implemented pixel-perfect layouts and scalable frontend architecture for the booking platform.',
      ],
    },
    {
      role: 'Frontend Developer',
      company: 'PT Antikode',
      period: 'Mar 2022 — Sep 2024',
      points: [
        'Delivered 25+ client sites: XL.CO.ID, Karafuru, Klub Disney (Disney Hotstar), WeTheFest, Prudential, Peruri and more.',
        'Built Shopify-backed e-commerce storefronts (Nagarey, Feal, Union Bakery, Monstore).',
      ],
    },
    {
      role: 'Earlier roles',
      company: 'UOB Infinity (SG) · IFG · IDX Consulting · Bejana Investidata',
      period: '2020 — 2024',
      points: [
        'Banking, insurance and payroll platforms with React, Next.js and Vue.',
        'B.Sc. Software Engineering, Politeknik Negeri Bandung (2017–2021).',
      ],
    },
  ],

  contact: {
    email: 'salman.hafizh1305@gmail.com',
    github: 'https://github.com/caamaann',
    linkedin: 'https://www.linkedin.com/in/caamaann/',
  },

  cvPath: '/cv.pdf',

  sectionTitles: {
    projects: 'Projects',
    about: 'About & Skills',
    resume: 'Resume',
    contact: 'Contact',
  },
}
