import World from "@/components/world";
import { featured, projects, siteConfig as me, timeline } from "@/lib/profile";
import Image from "next/image";

function Projects() {
  return (
    <>
      <h2>Project arcade</h2>
      <div className="showcase">
        {featured.map((p) => (
          <article key={p.repo}>
            <a href={p.url}>
              <Image
                width={1360}
                height={920}
                unoptimized
                alt={p.alt}
                src={"/art/" + p.image + ".webp"}
              />
            </a>
            <h3>{p.name}</h3>
            <p>{p.copy}</p>
            <small>{p.stack}</small>
            <div className="links">
              <a href={p.url}>Live demo ↗</a>
              <a href={me.github + "/" + p.repo}>GitHub ↗</a>
            </div>
          </article>
        ))}
      </div>
      <h3>More projects</h3>
      {projects.map((p) => (
        <details key={p.name} name="projects">
          <summary>{p.name}</summary>
          <p>{p.description}</p>
          <div className="links">
            {p.demo && <a href={p.demo}>Live demo ↗</a>}
            {p.repos.map((repo) => (
              <a key={repo} href={me.github + "/" + repo}>
                {p.repos.length === 1
                  ? "GitHub"
                  : repo.replace(/^dflow-builder-commands-(.+)-test$/, "$1")}{" "}
                ↗
              </a>
            ))}
          </div>
        </details>
      ))}
    </>
  );
}

function Story() {
  return (
    <>
      <h2>My story</h2>
      <p>
        I’m Mani, a full-stack developer based in Hyderabad. I got my start in machine learning,
        then spent an internship building backend APIs. Today I build interfaces and the systems
        that keep them running.
      </p>
      <p>
        My side projects often start with a small question. Can a whole status update fit inside a
        URL? Can two people play a board game together without a server in the middle?
      </p>
      {timeline.map((item) => (
        <article key={item.place}>
          <small>{item.period}</small>
          <h3>{item.role}</h3>
          <strong>
            {item.place} · {item.location}
          </strong>
          <p>{item.description}</p>
        </article>
      ))}
    </>
  );
}

function Contact() {
  return (
    <>
      <h2>Air mail</h2>
      <p>Have a project in mind or a question about my work?</p>
      <a className="email" href={"mailto:" + me.email}>
        {me.email} ↗
      </a>
      <div className="links">
        <a href={me.github}>GitHub ↗</a>
        <a href={me.linkedin}>LinkedIn ↗</a>
      </div>
    </>
  );
}

export default function Home() {
  return <World work={<Projects />} about={<Story />} contact={<Contact />} />;
}
