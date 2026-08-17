import Link from "next/link";
import PodHero from "@/components/PodHero";
import VoiceWorkflow from "@/components/VoiceWorkflow";
import PrivacyFlow from "@/components/PrivacyFlow";
import StationGrid from "@/components/StationGrid";
import ImpactGlobe from "@/components/ImpactGlobe";
import Countdown from "@/components/Countdown";
import ReserveButton from "@/components/ReserveButton";
import Reveal from "@/components/Reveal";
import Photo from "@/components/Photo";
import Icon from "@/components/Icons";
import CanceledNotice from "@/components/CanceledNotice";
import { PILLARS, EXTERIOR_BADGES, AUDIENCES, LAUNCH_LABEL } from "@/lib/content";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <>
      <PodHero />

      {/* What it is ------------------------------------------------------- */}
      <section className="section" id="about">
        <div className="wrap">
          <CanceledNotice />
          <div className={styles.intro}>
            <Reveal className={styles.introText}>
              <span className="eyebrow">What it is</span>
              <h2>A walk-in health check that needs no doctor, no internet and no grid.</h2>
              <p>
                The AI Medical Diagnostic Pod is a phone-booth-sized booth you step into on your own. It talks you through
                seven fixed medical stations, one at a time, in your language. A fine-tuned medical model on the computer
                inside listens, measures and tells you plainly whether this can be managed at home or needs a real
                clinic — soon, or now.
              </p>
              <p>
                It runs on a roof solar panel, cleans itself between people, and never sends a byte anywhere. It is built
                for the places where the nearest clinician is a day away.
              </p>
              <ul className={styles.badges} aria-label="As printed on the pod">
                {EXTERIOR_BADGES.map((b) => (
                  <li key={b.title}>
                    <Icon name={b.icon} />
                    <span>
                      <strong>{b.title}</strong>
                      <span>{b.sub}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={120}>
              <Photo name="hero-deployment.jpg" caption="Pod exterior in a rural setting, morning light" ratio="4 / 5" priority />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Pillars ---------------------------------------------------------- */}
      <section className="section section--tight">
        <div className="wrap">
          <ul className={styles.pillars} aria-label="Four things that make it different">
            {PILLARS.map((p, i) => (
              <Reveal as="li" key={p.id} delay={i * 70} className={styles.pillar}>
                <Icon name={p.icon} />
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Voice-first guidance -------------------------------------------- */}
      <section className="section" id="voice">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="eyebrow">Voice-first guidance</span>
            <h2>It talks you through. One step at a time.</h2>
            <p className="lead">
              No reading required. The pod speaks, shows a picture and lights up the right station. You can answer by
              voice or by touch — either one is fine. This is the whole session, as the pod says it.
            </p>
          </Reveal>
          <VoiceWorkflow />
        </div>
      </section>

      {/* Privacy ---------------------------------------------------------- */}
      <section className="section" id="privacy">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="eyebrow">Privacy &amp; access</span>
            <h2>Green means walk in. Red means someone already has.</h2>
            <p className="lead">
              The only thing the outside of the pod ever says is whether it is free. Inside, the glass goes opaque and
              nothing about you leaves the booth — not to a server, not to a phone, not to anyone.
            </p>
          </Reveal>
          <Reveal>
            <PrivacyFlow />
          </Reveal>
        </div>
      </section>

      {/* Stations --------------------------------------------------------- */}
      <section className="section" id="stations">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="eyebrow">Seven fixed stations</span>
            <h2>A clinician’s toolkit, bolted to the wall.</h2>
            <p className="lead">
              Every station is fixed, tamper-resistant and used the same way every time, so the measurements are as good
              on the thousandth session as on the first.
            </p>
          </Reveal>
          <Reveal>
            <StationGrid />
          </Reveal>
          <div className={styles.stationsFoot}>
            <span className="faint">All fixed, all tamper-resistant. Read by the edge computer inside the pod.</span>
            <Link href="/device#stations" className="btn btn-outline btn-sm">
              Explore the device <Icon name="arrowRight" />
            </Link>
          </div>
        </div>
      </section>

      {/* Impact ----------------------------------------------------------- */}
      <section className="section" id="impact">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="eyebrow">Impact</span>
            <h2>Where the pods will report from — and what they’ll count.</h2>
            <p className="lead">
              Once deployed, every pod publishes an aggregate, region-level feed: how many sessions it ran, how many ended
              in an urgent referral. No names, no locations. This is a live preview of that view, running on illustrative
              numbers until real pods report in.
            </p>
          </Reveal>
          <ImpactGlobe />
        </div>
      </section>

      {/* Who it's for + CTA ---------------------------------------------- */}
      <section className="section" id="who">
        <div className="wrap">
          <div className={styles.audiences}>
            <Reveal>
              <span className="eyebrow">Who it’s for</span>
              <h2 style={{ marginTop: "0.75rem", marginBottom: "1.25rem" }}>Built with the people who will run it.</h2>
              <ul className={styles.audienceList}>
                {AUDIENCES.map((a) => (
                  <li key={a}>
                    <Icon name="check" />
                    {a}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={120} className={styles.ctaCard}>
              <span className="eyebrow">Get involved</span>
              <h3>Prototyping now. Launching {LAUNCH_LABEL}.</h3>
              <p>
                Reserve early access for a clinic or field programme, talk to us about a pilot, or help build it. Every
                donation goes toward the next pod in the field.
              </p>
              <div className="btn-row">
                <ReserveButton />
                <Link href="/contact" className="btn btn-outline">
                  Talk to us
                </Link>
              </div>
              <div className={styles.ctaLinks}>
                <Link href="/model">
                  Talk to the model <span>Try it</span>
                </Link>
                <Link href="/careers">
                  Work with us <span>Collaborate</span>
                </Link>
                <Link href="/donate">
                  Fund a pod <span>Donate</span>
                </Link>
              </div>
            </Reveal>
          </div>
          <Reveal className={styles.launch}>
            <div>
              <span className="eyebrow">Launch</span>
              <h3 style={{ marginTop: "0.5rem" }}>Counting down to {LAUNCH_LABEL}</h3>
              <p>The first pods go into the field in November 2026. Follow the countdown, or reserve a place in the first batch.</p>
            </div>
            <Link href="/countdown" aria-label="Open the launch countdown">
              <Countdown compact />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
