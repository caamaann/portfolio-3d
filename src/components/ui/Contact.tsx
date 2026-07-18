import { GitBranch, Link, Mail } from 'lucide-react'
import { content } from '@/data/content'
import styles from '@/components/ui/Panels.module.css'

export default function Contact() {
  const { email, github, linkedin } = content.contact
  return (
    <ul className={styles.contactList}>
      <li>
        <a href={`mailto:${email}`}>
          <Mail size={20} aria-hidden />
          {email}
        </a>
      </li>
      <li>
        <a href={github} target="_blank" rel="noreferrer">
          <GitBranch size={20} aria-hidden />
          GitHub
        </a>
      </li>
      <li>
        <a href={linkedin} target="_blank" rel="noreferrer">
          <Link size={20} aria-hidden />
          LinkedIn
        </a>
      </li>
    </ul>
  )
}
