import { content } from '@/data/content'
import styles from '@/components/ui/Panels.module.css'

export default function About() {
  return (
    <div>
      <div className={styles.prose}>
        {content.bio.map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}
      </div>
      {content.skills.map((group) => (
        <section key={group.name}>
          <h3 className={styles.groupTitle}>{group.name}</h3>
          <ul className={styles.tags}>
            {group.skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
