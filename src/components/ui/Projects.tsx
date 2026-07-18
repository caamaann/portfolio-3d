import { ExternalLink, GitBranch } from 'lucide-react'
import { content } from '@/data/content'
import styles from '@/components/ui/Panels.module.css'

export default function Projects() {
  return (
    <div className={styles.stack}>
      {content.projects.map((project) => (
        <article key={project.title} className={styles.card}>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <ul className={styles.tags}>
            {project.tech.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
          <div className={styles.links}>
            {project.links.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                {link.label.toLowerCase().includes('github') ? (
                  <GitBranch size={16} aria-hidden />
                ) : (
                  <ExternalLink size={16} aria-hidden />
                )}
                {link.label}
              </a>
            ))}
          </div>
        </article>
      ))}
    </div>
  )
}
