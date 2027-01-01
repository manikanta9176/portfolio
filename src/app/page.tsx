import { connection } from "next/server";
import { portfolioMode } from "@/lib/mode";
import Professional from "@/components/professional";
import AppDemos from "@/components/app-demos";
import Portfolio from "@/editions/portfolio";
import { featured, projects, siteConfig as me, timeline } from "@/lib/profile";
import Image from "next/image";

function Projects({ islands }: { islands: boolean }) {
  return (
    <>
      <h2>{islands ? "Project workshop" : "Projects"}</h2>
      {islands && (
        <p>
          <a href="#app-demos">Explore six app demos →</a>
        </p>
      )}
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
      {!islands && <AppDemos />}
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

function Contact({ islands }: { islands: boolean }) {
  return (
    <>
      <h2>{islands ? "Air mail" : "Get in touch"}</h2>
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

export default async function Home() {
  await connection();
  const mode = portfolioMode(process.env.PORTFOLIO_MODE);
  if (mode === "professional") return <Professional />;

  const islands = mode === "islands";
  return (
    <Portfolio
      mode={mode}
      work={<Projects islands={islands} />}
      about={<Story />}
      contact={<Contact islands={islands} />}
    />
  );
}
