export type Style = 'toon' | 'realistic'
export type Mode = 'day' | 'night'
export type Quality = 'high' | 'low'

export type SectionId = 'overview' | 'projects' | 'about' | 'resume' | 'contact'
/** Sections that open an HTML panel (everything except the overview). */
export type PanelSection = Exclude<SectionId, 'overview'>
/** Clickable mesh groups in the room. */
export type HotspotId = PanelSection | 'cat'

export interface ProjectLink {
  label: string
  url: string
}

export interface Project {
  title: string
  description: string
  tech: string[]
  links: ProjectLink[]
}

export interface SkillGroup {
  name: string
  skills: string[]
}

export interface Experience {
  role: string
  company: string
  period: string
  points: string[]
}

export interface ContactInfo {
  email: string
  github: string
  linkedin: string
}

export interface SiteContent {
  name: string
  tagline: string
  bio: string[]
  projects: Project[]
  skills: SkillGroup[]
  experience: Experience[]
  contact: ContactInfo
  /** Path (under /public) served as the downloadable CV. */
  cvPath: string
  sectionTitles: Record<PanelSection, string>
}
