import type { Metadata } from "next";
import Link from "next/link";
import { selectedWork, skills } from "@/lib/career";
import { siteConfig, timeline } from "@/lib/profile";
import PrintButton from "./print-button";
import styles from "./resume.module.css";

export const metadata: Metadata = {
  title: `${siteConfig.name} | Résumé`,
  description: `Experience, education and selected projects for ${siteConfig.name}.`,
  alternates: { canonical: "/resume" },
  openGraph: {
    title: `${siteConfig.name} | Résumé`,
    url: "/resume",
    images: ["/art/manikanta.webp"],
  },
};

export default function Resume() {
  const [current, internship, education] = timeline;

  return (
    <div className={styles.page}>
      <div className={styles.controls}>
        <Link href="/">← Portfolio</Link>
        <PrintButton className={styles.print} />
      </div>
      <main className={styles.document}>
        <header>
          <h1>{siteConfig.name}</h1>
          <p className={styles.role}>{siteConfig.role}</p>
          <address>
            <span>{siteConfig.city}</span>
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            <a href={siteConfig.url}>manikanta.net</a>
            <a href={siteConfig.github}>GitHub</a>
            <a href={siteConfig.linkedin}>LinkedIn</a>
          </address>
        </header>
        <section aria-labelledby="resume-experience">
          <h2 id="resume-experience">Experience</h2>
          {[current, internship].map((job) => (
            <article key={job.place}>
              <div className={styles.row}>
                <h3>{job.role}</h3>
                <p>{job.period}</p>
              </div>
              <p className={styles.organization}>
                {job.place}, {job.location}
              </p>
              <p>{job.description}</p>
            </article>
          ))}
        </section>
        <section aria-labelledby="resume-projects">
          <h2 id="resume-projects">Selected projects</h2>
          {selectedWork.map((project) => (
            <article key={project.repo}>
              <div className={styles.row}>
                <h3>
                  <a href={project.url}>{project.name}</a>
                </h3>
                <a
                  href={`${siteConfig.github}/${project.repo}`}
                  aria-label={`Source code for ${project.name}`}
                >
                  Source code
                </a>
              </div>
              <p>
                {project.copy} Built with {project.stack}.
              </p>
            </article>
          ))}
        </section>
        <section aria-labelledby="resume-education">
          <h2 id="resume-education">Education</h2>
          <div className={styles.row}>
            <h3>{education.role}</h3>
            <p>{education.period}</p>
          </div>
          <p className={styles.organization}>
            {education.place}, {education.location}
          </p>
        </section>
        <section aria-labelledby="resume-skills">
          <h2 id="resume-skills">Technical skills</h2>
          <dl className={styles.skills}>
            {skills.map(({ area, tools }) => (
              <div key={area}>
                <dt>{area}</dt>
                <dd>{tools.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </div>
  );
}
