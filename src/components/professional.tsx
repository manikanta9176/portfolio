import Image from "next/image";
import Link from "next/link";
import { developerTools, portrait, professionalSummary, selectedWork, skills } from "@/lib/career";
import { siteConfig, timeline } from "@/lib/profile";
import styles from "./professional.module.css";
import AppDemos from "./app-demos";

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

const [terrace, playdeck] = selectedWork;
const [riskline, devbench] = developerTools;
const otherProjects = [
  {
    name: playdeck.name,
    category: playdeck.category,
    description: playdeck.copy,
    repo: playdeck.repo,
    demo: playdeck.url,
    image: playdeck.image,
    alt: playdeck.alt,
  },
  {
    name: devbench.name,
    category: devbench.category,
    description: devbench.description,
    repo: devbench.repos[0],
    demo: devbench.demo,
    image: "devbench",
    alt: "Devbench workspace with its developer tools",
  },
  {
    name: riskline.name,
    category: riskline.category,
    description: riskline.description,
    repo: riskline.repos[0],
    demo: riskline.demo,
    image: "riskline",
    alt: "Riskline workspace for reviewing code changes",
  },
];

export default function Professional() {
  const [current, internship, education] = timeline;
  const [firstName, lastName] = siteConfig.name.split(" ");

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
              Résumé <span aria-hidden="true">↗</span>
            </Link>
          </nav>
        </div>
      </header>
      <main id="main">
        <section className={styles.hero} aria-labelledby="name">
          <div className={`${styles.wrap} ${styles.heroInner}`}>
            <div className={styles.heroCopy}>
              <p className={styles.role}>{siteConfig.role}</p>
              <h1 id="name">
                <span>{firstName}</span> <span>{lastName}</span>
              </h1>
              <p className={styles.intro}>{professionalSummary}</p>
              <div className={styles.actions}>
                <a className={styles.primary} href="#projects">
                  View projects <span aria-hidden="true">↓</span>
                </a>
                <Link className={styles.secondary} href="/resume">
                  View résumé <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
            <div className={styles.heroArt} aria-hidden="true">
              <Image
                src="/art/engineering-studio.webp"
                alt=""
                fill
                sizes="(max-width: 760px) 93vw, (max-width: 1350px) 49vw, 660px"
                fetchPriority="high"
              />
            </div>
            <div className={styles.heroMeta}>
              <div className={styles.location}>
                <Image src={portrait} alt="" width={40} height={40} unoptimized />
                <span>{siteConfig.city}</span>
              </div>
              <div className={styles.socials}>
                <a href={siteConfig.github}>
                  GitHub <span aria-hidden="true">↗</span>
                </a>
                <a href={siteConfig.linkedin}>
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
                <a href={emailLink}>Email</a>
              </div>
            </div>
          </div>
        </section>

        <section
          className={`${styles.wrap} ${styles.section}`}
          id="projects"
          aria-labelledby="projects-title"
        >
          <div className={styles.sectionHeading}>
            <h2 id="projects-title">Selected projects</h2>
            <a href={siteConfig.github}>
              More on GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
          <article className={styles.feature}>
            <div className={styles.featureCopy}>
              <p className={styles.category}>{terrace.category}</p>
              <h3>{terrace.name}</h3>
              <p>{terrace.copy}</p>
              <ul className={styles.featureStack} aria-label="Technology used">
                {terrace.stack.split(", ").map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
              <ExternalLinks
                name={terrace.name}
                demo={terrace.url}
                source={`${siteConfig.github}/${terrace.repo}`}
              />
            </div>
            <a
              href={terrace.url}
              className={styles.featurePreview}
              aria-label={`Open ${terrace.name} live demo`}
            >
              <div className={styles.productWindow}>
                <p className={styles.windowBar} aria-hidden="true">
                  <span />
                  {new URL(terrace.url).hostname}
                </p>
                <Image
                  alt={terrace.alt}
                  src={`/art/${terrace.image}.webp`}
                  width={1360}
                  height={920}
                  sizes="(max-width: 760px) 94vw, 56vw"
                />
              </div>
            </a>
          </article>
          <div className={styles.projects}>
            {otherProjects.map((project) => (
              <article className={styles.project} key={project.name}>
                <a
                  className={styles.screenshot}
                  href={project.demo ?? `${siteConfig.github}/${project.repo}`}
                  aria-label={
                    project.demo
                      ? `Preview ${project.name} live`
                      : `View ${project.name} source code`
                  }
                >
                  <Image
                    src={`/art/${project.image}.webp`}
                    alt={project.alt}
                    width={1120}
                    height={760}
                    sizes="(max-width: 560px) 92vw, (max-width: 960px) 45vw, 380px"
                  />
                </a>
                <div className={styles.projectBody}>
                  <p className={styles.category}>{project.category}</p>
                  <h3>{project.name}</h3>
                  <p>{project.description}</p>
                  <ExternalLinks
                    name={project.name}
                    demo={project.demo}
                    source={`${siteConfig.github}/${project.repo}`}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className={`${styles.wrap} ${styles.section}`}>
          <AppDemos />
        </div>

        <div className={styles.careerBand}>
          <section
            className={`${styles.wrap} ${styles.section}`}
            id="experience"
            aria-labelledby="experience-title"
          >
            <div className={styles.sectionHeading}>
              <h2 id="experience-title">Experience</h2>
              <Link href="/resume">
                Full résumé <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className={styles.career}>
              <div className={styles.timeline}>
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
                <article className={styles.job}>
                  <p className={styles.period}>{education.period}</p>
                  <div>
                    <p className={styles.category}>Education</p>
                    <h3>{education.role}</h3>
                    <p className={styles.organization}>
                      {education.place} <span>{education.location}</span>
                    </p>
                  </div>
                </article>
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
        </div>

        <section className={styles.contact} id="contact" aria-labelledby="contact-title">
          <div className={`${styles.wrap} ${styles.contactInner}`}>
            <div>
              <h2 id="contact-title">Get in touch</h2>
              <p>For engineering roles and project inquiries.</p>
            </div>
            <div className={styles.contactLinks}>
              <a className={styles.email} href={emailLink}>
                {siteConfig.email} <span aria-hidden="true">↗</span>
              </a>
              <a href={siteConfig.linkedin}>
                Connect on LinkedIn <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <div className={`${styles.wrap} ${styles.footerInner}`}>
          <p>{siteConfig.name}</p>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
