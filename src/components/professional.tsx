import Image from "next/image";
import Link from "next/link";
import { developerTools, portrait, professionalSummary, selectedWork, skills } from "@/lib/career";
import { siteConfig, timeline } from "@/lib/profile";
import styles from "./professional.module.css";

const emailLink = "mailto:" + siteConfig.email;

function ExternalLinks({ name, demo, source }: { name: string; demo?: string; source: string }) {
  return (
    <div className={styles.projectLinks}>
      {demo && (
        <a href={demo} aria-label={`Live demo for ${name}`}>
          Live demo <span aria-hidden="true">↗</span>
        </a>
      )}
      <a href={source} aria-label={`Source code for ${name} on GitHub`}>
        Source code <span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}

export default function Professional() {
  const [current, internship, education] = timeline;

  return (
    <div className={styles.site} id="top" data-mode="professional">
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <header className={styles.header}>
        <div className={`${styles.wrap} ${styles.headerInner}`}>
          <a className={styles.brand} href="#top">
            <span className={styles.mark} aria-hidden="true">
              MP
            </span>
            <span>{siteConfig.name}</span>
          </a>
          <nav aria-label="Main navigation" className={styles.nav}>
            <a href="#projects">Projects</a>
            <a href="#experience">Experience</a>
            <a href="#contact">Contact</a>
            <Link href="/resume" className={styles.navResume}>
              Résumé
            </Link>
          </nav>
        </div>
      </header>
      <main className={styles.wrap} id="main">
        <section className={styles.hero} aria-labelledby="name">
          <div>
            <p className={styles.location}>{siteConfig.city}</p>
            <h1 id="name">{siteConfig.name}</h1>
            <p className={styles.role}>{siteConfig.role}</p>
            <p className={styles.intro}>{professionalSummary}</p>
            <div className={styles.actions}>
              <a className={styles.primary} href="#projects">
                View projects
              </a>
              <Link className={styles.secondary} href="/resume">
                View résumé
              </Link>
            </div>
            <div className={styles.socials}>
              <a href={siteConfig.github}>GitHub</a>
              <a href={siteConfig.linkedin}>LinkedIn</a>
              <a href={emailLink}>Email</a>
            </div>
          </div>
          <div className={styles.portrait}>
            <Image src={portrait} alt={siteConfig.name} width={460} height={460} unoptimized />
          </div>
        </section>

        <section className={styles.section} id="projects" aria-labelledby="projects-title">
          <div className={styles.sectionHeading}>
            <h2 id="projects-title">Selected projects</h2>
            <a href={siteConfig.github}>
              More on GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className={styles.projects}>
            {selectedWork.map((project) => (
              <article className={styles.project} key={project.repo}>
                <a
                  className={styles.screenshot}
                  href={project.url}
                  aria-label={`Open ${project.name} live demo`}
                >
                  <Image
                    src={`/art/${project.image}.webp`}
                    alt={project.alt}
                    width={1360}
                    height={920}
                    sizes="(max-width: 720px) 88vw, (max-width: 1160px) 45vw, 520px"
                  />
                </a>
                <div className={styles.projectBody}>
                  <p className={styles.category}>{project.category}</p>
                  <h3>{project.name}</h3>
                  <p>{project.copy}</p>
                  <p className={styles.stack}>{project.stack}</p>
                  <ExternalLinks
                    name={project.name}
                    demo={project.url}
                    source={`${siteConfig.github}/${project.repo}`}
                  />
                </div>
              </article>
            ))}
          </div>
          <div className={styles.tools}>
            {developerTools.map((project) => (
              <article key={project.name}>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <ExternalLinks
                  name={project.name}
                  demo={project.demo}
                  source={`${siteConfig.github}/${project.repos[0]}`}
                />
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} id="experience" aria-labelledby="experience-title">
          <div className={styles.sectionHeading}>
            <h2 id="experience-title">Experience</h2>
          </div>
          <div className={styles.career}>
            <div>
              {[current, internship].map((job) => (
                <article className={styles.job} key={job.place}>
                  <p className={styles.period}>{job.period}</p>
                  <div>
                    <h3>{job.role}</h3>
                    <p className={styles.organization}>
                      {job.place} <span>{job.location}</span>
                    </p>
                    <p>{job.description}</p>
                  </div>
                </article>
              ))}
              <div className={styles.education}>
                <h3>Education</h3>
                <article className={styles.job}>
                  <p className={styles.period}>{education.period}</p>
                  <div>
                    <h4>{education.role}</h4>
                    <p className={styles.organization}>
                      {education.place} <span>{education.location}</span>
                    </p>
                  </div>
                </article>
              </div>
            </div>
            <aside className={styles.skills} aria-labelledby="skills-title">
              <h3 id="skills-title">Technical skills</h3>
              <dl>
                {skills.map(({ area, tools }) => (
                  <div key={area}>
                    <dt>{area}</dt>
                    <dd>{tools.join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </section>

        <section className={styles.contact} id="contact" aria-labelledby="contact-title">
          <div>
            <h2 id="contact-title">Get in touch</h2>
            <p>
              For full-stack engineering roles and project inquiries, email me or reach out on
              LinkedIn.
            </p>
          </div>
          <div className={styles.contactLinks}>
            <a href={emailLink}>{siteConfig.email}</a>
            <a href={siteConfig.linkedin}>
              Connect on LinkedIn <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
      </main>
      <footer className={`${styles.wrap} ${styles.footer}`}>
        <p>{siteConfig.name}</p>
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}
