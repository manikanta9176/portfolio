import Image from "next/image";
import { appDemos } from "@/lib/profile";
import styles from "./app-demos.module.css";

export default function AppDemos() {
  return (
    <section id="app-demos" aria-labelledby="demos-title">
      <h2 id="demos-title">App demos</h2>
      <p>Choose a role and explore with sample data. No sign-in needed.</p>
      <div className={styles.demos}>
        <div className={styles.grid}>
          {appDemos.map(({ name, slug, description }) => (
            <article key={slug}>
              <Image src={`/art/demos/${slug}.webp`} width={510} height={338} unoptimized alt="" />
              <h3>{name}</h3>
              <p>{description}</p>
              <a
                href={`https://${slug}.manikanta.net/login?demo=1`}
                aria-label={`Try Demo for ${name}`}
              >
                Try Demo <span aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
