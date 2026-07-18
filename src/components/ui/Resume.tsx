import { Download } from 'lucide-react'
import { content } from '@/data/content'
import styles from '@/components/ui/Panels.module.css'

export default function Resume() {
  return (
    <div>
      <ol className={styles.timeline}>
        {content.experience.map((job) => (
          <li key={`${job.company}-${job.period}`}>
            <h3 className={styles.role}>
              {job.role} · {job.company}
            </h3>
            <span className={styles.period}>{job.period}</span>
            <ul className={styles.points}>
              {job.points.map((point) => (
                <li key={point.slice(0, 24)}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <a className={styles.cta} href={content.cvPath} download>
        <Download size={18} aria-hidden />
        Download CV
      </a>
    </div>
  )
}
