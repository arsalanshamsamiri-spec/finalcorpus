import Link from "next/link";
import DeviceViewer from "@/components/DeviceViewer";
import StationGrid from "@/components/StationGrid";
import SanitationCycle from "@/components/SanitationCycle";
import ArchitectureDiagram from "@/components/ArchitectureDiagram";
import SpecSheet from "@/components/SpecSheet";
import BuildSetup from "@/components/BuildSetup";
import VoiceWorkflow from "@/components/VoiceWorkflow";
import { Environments, Durability, DesignedForPeople, KeyBenefits } from "@/components/EnvironmentGrid";
import Reveal from "@/components/Reveal";
import Photo from "@/components/Photo";
import Icon from "@/components/Icons";
import ReserveButton from "@/components/ReserveButton";
import { EXTERIOR_BADGES, SANITATION_CYCLE_SECONDS, BUILD_SUMMARY } from "@/lib/content";
import styles from "./page.module.css";

export const metadata = {
  title: "The device",
  description:
    "Hardware deep-dive: a walk-in, solar-powered, fully offline diagnostic pod with seven fixed stations, a 90-second self-cleaning cycle, and an edge AI computer that never needs the internet.",
};

const SOFTWARE = [
  { icon: "chip", title: "NVIDIA Jetson Orin NX", body: "Edge computer in the service bay. All inference, signal processing and storage happens here." },
  { icon: "results", title: "Quantized, fine-tuned medical model", body: "Small enough to run locally at conversational speed; tuned for triage, not chit-chat." },
  { icon: "clinical", title: "Grounded in WHO IMCI, MSF and Hesperian", body: "The questions it asks and the thresholds it uses come from published field protocols." },
  { icon: "voice", title: "Offline speech-to-text and text-to-speech", body: "50+ languages, customizable per site. No cloud voice service is involved." },
  { icon: "encrypt", title: "Encrypted local data", body: "Session data is encrypted at rest inside the pod and never transmitted." },
];

export default function DevicePage() {
  return (
    <>
      <section className={`wrap ${styles.hero}`}>
        <div className={styles.heroHead}>
          <span className="eyebrow">The device</span>
          <h1>A walk-in booth. Solar on the roof, a clinician’s toolkit inside, and no wire out.</h1>
          <p className="lead">
            Drag it, tap it, open it up. This is a working model of the pod, built to the same dimensions as the unit
            going into the field: 1.3 m by 1.3 m, 2.4 m tall, about 400 kg.
          </p>
        </div>
        <DeviceViewer />
        <ul className={styles.badges} aria-label="As printed on the pod">
          {EXTERIOR_BADGES.map((b) => (
            <li key={b.title} className={styles.badge}>
              <Icon name={b.icon} />
              <span>
                <strong>{b.title}</strong>
                <span>{b.sub}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Stations ---------------------------------------------------------- */}
      <section className="section" id="stations">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="eyebrow">Seven fixed stations</span>
            <h2>What’s on the walls, and what the pod says when it asks you to use it.</h2>
            <p className="lead">
              Stations 1–3 are on the left wall, 4–6 on the right, and the scale is in the floor. Each is fixed and
              tamper-resistant. Real photos of each module drop into the slots below as they’re taken.
            </p>
          </Reveal>
          <StationGrid full />
        </div>
      </section>

      {/* Voice flow (compact) ------------------------------------------------ */}
      <section className="section" id="voice">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="eyebrow">What the pod says</span>
            <h2>The session, in the pod’s own words.</h2>
            <p className="lead">Voice first, touch as an equal option, one instruction at a time. Swipe or use the arrows.</p>
          </Reveal>
          <VoiceWorkflow />
        </div>
      </section>

      {/* Sanitation ---------------------------------------------------------- */}
      <section className="section" id="sanitation">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="eyebrow">Smart sanitation cycle</span>
            <h2>Clean before the next person. Every time, in about {SANITATION_CYCLE_SECONDS} seconds.</h2>
            <p className="lead">
              When a session ends and the door closes, the pod locks itself, runs UV-C over every surface, cycles the air
              through a HEPA filter, wipes the touch surfaces and only then shows AVAILABLE again. Nobody has to remember
              to do it.
            </p>
          </Reveal>
          <SanitationCycle />
        </div>
      </section>

      {/* Architecture --------------------------------------------------------- */}
      <section className="section" id="architecture">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="eyebrow">System architecture</span>
            <h2>Everything that matters happens inside the pod.</h2>
            <p className="lead">
              Sensors feed an edge computer. The model runs there. The result is spoken there. The data stays there,
              encrypted. Connectivity is a maintenance convenience — it is drawn separately because it is separate.
            </p>
          </Reveal>
          <ArchitectureDiagram />
          <div className={styles.software}>
            <div>
              <span className="eyebrow">Software on the pod</span>
              <h3 style={{ margin: "0.75rem 0 1rem", fontSize: "1.4rem" }}>A small model, a serious rulebook.</h3>
              <p className="muted">
                The model inside the pod is not a general chatbot. It is a fine-tuned, quantized medical model whose
                behaviour is built from WHO IMCI protocols, MSF field guidelines and Hesperian’s “Where There Is No
                Doctor”. You can talk to a preview of it on the <Link href="/model">Model page</Link>.
              </p>
            </div>
            <ul className={styles.softwareList}>
              {SOFTWARE.map((s) => (
                <li key={s.title}>
                  <Icon name={s.icon} />
                  <strong>{s.title}</strong>
                  <span>{s.body}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.parts}>
            <Photo name="device-enclosure.jpg" caption="Steel enclosure detail" ratio="4 / 3" />
            <Photo name="device-solar-panel.jpg" caption="Roof solar panel" ratio="4 / 3" />
            <Photo name="device-compute.jpg" caption="Edge computer bay (Jetson Orin NX)" ratio="4 / 3" />
            <Photo name="device-sanitation.jpg" caption="UV-C / HEPA module" ratio="4 / 3" />
          </div>
        </div>
      </section>

      {/* Specs ------------------------------------------------------------------- */}
      <section className="section" id="specs">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="eyebrow">Specifications</span>
            <h2>The numbers, as printed.</h2>
          </Reveal>
          <div className={styles.specGrid}>
            <SpecSheet />
            <div className={styles.specSide}>
              <div>
                <h3 className={styles.subhead}>Durable &amp; secure</h3>
                <Durability />
              </div>
              <div>
                <h3 className={styles.subhead}>Designed for people</h3>
                <DesignedForPeople />
              </div>
              <div>
                <h3 className={styles.subhead}>Key benefits</h3>
                <KeyBenefits />
              </div>
            </div>
          </div>
          <div className={styles.envRow}>
            <h3 className={styles.subhead}>Built for any environment</h3>
            <Environments />
          </div>
        </div>
      </section>

      {/* Build & setup -------------------------------------------------------- */}
      <section className="section" id="build">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="eyebrow">Build &amp; setup</span>
            <h2>
              {BUILD_SUMMARY.steps} steps, {BUILD_SUMMARY.people} people, {BUILD_SUMMARY.hours} hours. No specialized tools.
            </h2>
            <p className="lead">
              The production unit is designed to arrive as one crate and go up in an afternoon with the hex key that
              ships in the box. Here is that afternoon, step by step. Design target; the animation is a simplified
              illustration.
            </p>
          </Reveal>
          <BuildSetup />
        </div>
      </section>

      <section className="section section--tight">
        <div className="wrap">
          <div className={styles.cta}>
            <div>
              <span className="eyebrow">Next</span>
              <h2 style={{ marginTop: "0.5rem" }}>Want one in the field?</h2>
            </div>
            <div className="btn-row">
              <ReserveButton />
              <Link href="/contact" className="btn btn-outline">
                Talk to us
              </Link>
              <Link href="/model" className="btn btn-ghost">
                Talk to the model <Icon name="arrowRight" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
