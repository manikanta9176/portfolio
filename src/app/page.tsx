import Image from "next/image";
import { LocalTime, MobileNav, SoundButton, ThemeButton } from "@/components/controls";
import { Scene } from "@/components/scene";
import { appDemos, featured, projects, siteConfig as me, timeline } from "@/lib/profile";

function Arrow({ direction = "out" }: { direction?: "up" | "down" | "out" }) {
  return (
    <svg
      className={`arrow ${direction}`}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path d="M10 18V2m-7 7 7-7 7 7" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function Logo() {
  return (
    <a className="logo" href="#top" aria-label="Manikanta Potnuru, home">
      MP<span>.</span>
    </a>
  );
}

function Navigation() {
  return (
    <nav aria-label="Main">
      <a href="#work">Work</a>
      <a href="#app-demos">Demos</a>
      <a href="#about">About</a>
      <a href="#experience">Experience</a>
    </nav>
  );
}

function Intro() {
  return (
    <div className="hero" id="top">
      <Scene />
      <header className="wrap">
        <Logo />
        <Navigation />
        <div className="actions">
          <ThemeButton />
          <a href="#contact" className="pill">
            Let’s talk <Arrow />
          </a>
          <MobileNav>
            <Navigation />
          </MobileNav>
        </div>
      </header>
      <div className="identity wrap">
        <h1>
          Manikanta
          <br />
          Potnuru<span>.</span>
        </h1>
        <p>{me.role}</p>
        <div className="location">
          <svg width="18" height="21" viewBox="0 0 18 22" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M5 1h8v2h3v3h2v7h-2v2h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2v-2H0V6h2V3h3zm1 5v6h6V6z"
            />
          </svg>
          {me.city}
          <LocalTime />
        </div>
      </div>
      <div className="hero-base wrap">
        <a href="#work">
          <Arrow direction="down" /> Scroll to explore
        </a>
        <SoundButton />
      </div>
    </div>
  );
}

function Work() {
  return (
    <section id="work" className="wrap block">
      <h2>
        Selected work<span>.</span>
      </h2>
      <div className="featured">
        {featured.map((project) => (
          <article key={project.repo}>
            <a
              href={project.url}
              className={`preview ${project.image}`}
              aria-label={`Open ${project.name} demo`}
            >
              <Image
                src={`/art/${project.image}.webp`}
                width={1360}
                height={920}
                alt={project.alt}
                unoptimized
              />
            </a>
            <h3>{project.name}</h3>
            <p>{project.copy}</p>
            <p className="stack">{project.stack}</p>
            <div className="links">
              <a href={project.url}>
                Live demo <Arrow />
              </a>
              <a href={`${me.github}/${project.repo}`}>
                GitHub <Arrow />
              </a>
            </div>
          </article>
        ))}
      </div>
      <h3 className="more">More projects</h3>
      {projects.map((project) => (
        <details key={project.name} name="projects">
          <summary>
            {project.name}
            <span>{project.category}</span>
          </summary>
          <p>{project.description}</p>
          <div className="links">
            {project.demo && (
              <a href={project.demo}>
                Live demo <Arrow />
              </a>
            )}
            {project.repos.map((repo) => (
              <a key={repo} href={`${me.github}/${repo}`}>
                {project.repos.length === 1
                  ? "GitHub"
                  : repo.replace(/^dflow-builder-commands-(.+)-test$/, "$1")}{" "}
                <Arrow />
              </a>
            ))}
          </div>
        </details>
      ))}
    </section>
  );
}

function AppDemos() {
  return (
    <section id="app-demos" className="app-showcase" aria-labelledby="app-demos-title">
      <div className="wrap block">
        <h2 id="app-demos-title">
          App demos<span>.</span>
        </h2>
        <p className="app-showcase-intro">
          Pick an app and choose a role to explore with sample data. No account needed.
        </p>
        <div className="app-demo-grid">
          {appDemos.map(({ name, slug, description }) => (
            <article key={slug}>
              <div className="app-demo-art" data-app={slug}>
                <Image src={`/art/demos/${slug}.webp`} alt="" width={510} height={338} unoptimized />
              </div>
              <h3>{name}</h3>
              <p>{description}</p>
              <div className="links">
                <a
                  href={`https://${slug}.manikanta.net/login?demo=1`}
                  aria-label={`Try Demo for ${name}`}
                >
                  Try Demo <Arrow />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <div className="bio">
      <section id="about" className="wrap split block">
        <h2>
          About me<span>.</span>
        </h2>
        <div>
          <p className="lead">
            I’m Mani, a full-stack developer based in Hyderabad. I build the interfaces people use
            and the systems that keep them running.
          </p>
          <p>
            I got my start in machine learning, then spent an internship building backend APIs.
            These days I work across the stack at Analytica Enterprise Solutions, from React
            components to deployment workflows.
          </p>
          <p>
            My side projects often start with a small question. Can a whole status update fit inside
            a URL? Can two people play a board game together without a server in the middle?
          </p>
        </div>
      </section>
      <section id="experience" className="wrap split block">
        <h2>
          Experience<span>.</span>
        </h2>
        <ol>
          {timeline.map((item) => (
            <li key={item.place}>
              <p className="period">{item.period}</p>
              <h3>{item.role}</h3>
              <p className="company">
                {item.place} · {item.location}
              </p>
              <p>{item.description}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">
        Skip to work
      </a>
      <main>
        <Intro />
        <Work />
        <AppDemos />
        <About />
      </main>
      <footer id="contact">
        <div className="sky" />
        <div className="wrap">
          <h2>
            Let’s talk<span>.</span>
          </h2>
          <a className="email" href={`mailto:${me.email}`}>
            {me.email} <Arrow />
          </a>
          <div className="links">
            <a href={me.github}>
              GitHub <Arrow />
            </a>
            <a href={me.linkedin}>
              LinkedIn <Arrow />
            </a>
          </div>
          <div className="signoff">
            <Logo />
            <a href="#top">
              Back to top <Arrow direction="up" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
