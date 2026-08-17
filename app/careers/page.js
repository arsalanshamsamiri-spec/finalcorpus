import CareersForm from "@/components/CareersForm";
import Reveal from "@/components/Reveal";
import Photo from "@/components/Photo";
import Icon from "@/components/Icons";
import { COLLABORATOR_TYPES } from "@/lib/content";
import styles from "./page.module.css";

export const metadata = {
  title: "Work with us",
  description: "Collaborate on the AI Medical Diagnostic Pod: clinicians, field partners, hardware, edge ML and everyone in between.",
};

export default function CareersPage() {
  return (
    <>
      <section className={`wrap ${styles.hero}`}>
        <div className={styles.heroHead}>
          <span className="eyebrow">Work with us</span>
          <h1>We are a small team building a hard thing. Come help.</h1>
          <p className="lead">
            There are no job titles here yet — there is a prototype, a launch date, and a long list of things we do not
            know how to do well. If you have done one of them, we would like to hear from you.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="wrap">
          <ul className={styles.types} aria-label="Ways to collaborate">
            {COLLABORATOR_TYPES.map((t, i) => (
              <Reveal as="li" key={t.id} delay={i * 60} className={styles.type}>
                <span className="num">{i + 1}</span>
                <h3>{t.title}</h3>
                <p>{t.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="inquire">
        <div className="wrap">
          <div className={styles.layout}>
            <div className={styles.aside}>
              <span className="eyebrow">How we work</span>
              <h2>Plainly, and in the field.</h2>
              <p>
                We build in the open with the clinicians and community health workers who will run the pods, we test in
                the conditions the pod will live in, and we say so when something is a design target rather than a
                measured result.
              </p>
              <ul className={styles.principles}>
                <li>
                  <Icon name="check" /> Remote-first, async by default. Field visits when they matter.
                </li>
                <li>
                  <Icon name="check" /> Paid engagements where we can, honest about it where we cannot yet.
                </li>
                <li>
                  <Icon name="check" /> Safety-critical mindset: when in doubt, the pod sends people to a clinic.
                </li>
                <li>
                  <Icon name="check" /> Credit where it is due, in public.
                </li>
              </ul>
              <div className={styles.photos}>
                <Photo name="team-01.jpg" caption="Team at the bench with the prototype" ratio="4 / 3" />
                <Photo name="team-02.jpg" caption="Field visit / partner conversation" ratio="4 / 3" />
              </div>
            </div>
            <div>
              <h2 style={{ marginBottom: "1rem" }}>Tell us what you’d bring.</h2>
              <CareersForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
