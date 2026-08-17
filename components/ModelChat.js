"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DISPOSITIONS } from "@/lib/triage";
import { haptic } from "@/lib/haptics";
import Icon from "./Icons";
import StatusPill from "./StatusPill";
import styles from "./ModelChat.module.css";

const TOKEN_KEY = "corpus.session.token";

function readToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY) || null;
  } catch {
    return null;
  }
}
function writeToken(t) {
  try {
    if (t) window.sessionStorage.setItem(TOKEN_KEY, t);
    else window.sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* private mode */
  }
}

/**
 * The Model page conversation. Voice-first (SpeechRecognition where the
 * browser has it), touch/typing always available, one question at a time,
 * with the free-preview → paid-session flow layered on top.
 */
export default function ModelChat({ priceLabel = "$5" }) {
  const [messages, setMessages] = useState([]); // {role, content, options?, disposition?, done?}
  const [state, setState] = useState(null); // demo-flow state (opaque)
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState(null); // 'live' | 'demo'
  const [freeLeft, setFreeLeft] = useState(null);
  const [paywall, setPaywall] = useState(false);
  const [paid, setPaid] = useState(false);
  const [notice, setNotice] = useState(null);
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [canListen, setCanListen] = useState(false);
  const [voiceOut, setVoiceOut] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const tokenRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const recRef = useRef(null);
  const started = useRef(false);

  const disposition = [...messages].reverse().find((m) => m.disposition)?.disposition || null;
  const last = messages[messages.length - 1];
  const options = last && last.role === "assistant" ? last.options || [] : [];

  const scrollToEnd = useCallback(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, []);

  const speak = useCallback(
    (s) => {
      if (!voiceOut || typeof window === "undefined" || !("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(s);
        u.rate = 0.95;
        window.speechSynthesis.speak(u);
      } catch {
        /* ignore */
      }
    },
    [voiceOut]
  );

  const ask = useCallback(
    async (userText, history, st) => {
      setBusy(true);
      setNotice(null);
      const outgoing = userText ? [...history, { role: "user", content: userText }] : history;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: outgoing.map((m) => ({ role: m.role, content: m.content })),
            state: st,
            token: tokenRef.current,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 402 && data.paywall) {
          setPaywall(true);
          setFreeLeft(0);
          return;
        }
        if (!res.ok) throw new Error(data.error || "The pod didn't answer. Please try again.");
        setMode(data.mode);
        setFreeLeft(data.freeTurnsLeft);
        setPaid(Boolean(data.paid));
        setState(data.state || null);
        setMessages([...outgoing, { role: "assistant", content: data.say, options: data.options || [], disposition: data.disposition || null, done: data.done }]);
        speak(data.say);
      } catch (e) {
        setNotice(e.message);
      } finally {
        setBusy(false);
      }
    },
    [speak]
  );

  // First load: capabilities, paid session (from a Stripe redirect or storage), greeting.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setCanListen(Boolean(SR));
    setCanSpeak("speechSynthesis" in window);
    const url = new URL(window.location.href);
    const sid = url.searchParams.get("session_id");
    const canceled = url.searchParams.get("canceled");
    tokenRef.current = readToken();
    if (tokenRef.current) setPaid(true);
    if (canceled) setNotice("Checkout was cancelled — the free preview is still yours.");
    (async () => {
      if (sid) {
        try {
          const r = await fetch("/api/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ session_id: sid }) });
          const d = await r.json().catch(() => ({}));
          if (r.ok && d.token) {
            tokenRef.current = d.token;
            writeToken(d.token);
            setPaid(true);
            setPaywall(false);
            setNotice("Payment confirmed. Your session is open for 24 hours.");
            haptic.confirm();
          } else setNotice(d.error || "We couldn't confirm the payment yet. If you were charged, refresh in a minute.");
        } catch {
          setNotice("We couldn't confirm the payment. Please refresh.");
        }
        url.searchParams.delete("session_id");
        window.history.replaceState({}, "", url.pathname + (url.search || ""));
      }
      ask(null, [], null);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollToEnd();
  }, [messages, busy, paywall, scrollToEnd]);

  // Keep the composer visible above the mobile keyboard.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => scrollToEnd();
    vv.addEventListener("resize", onResize);
    return () => vv.removeEventListener("resize", onResize);
  }, [scrollToEnd]);

  function send(t) {
    const clean = (t ?? text).trim();
    if (!clean || busy || paywall) return;
    haptic.confirm();
    setText("");
    if (inputRef.current) inputRef.current.style.height = "";
    ask(clean, messages, state);
  }

  function restart() {
    haptic.tap();
    setPaywall(false);
    setMessages([]);
    setState(null);
    ask(null, [], null);
  }

  function toggleListen() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = new SR();
    rec.lang = navigator.language || "en-US";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let finalText = "";
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      setText(finalText || interim);
    };
    rec.onend = () => {
      setListening(false);
      recRef.current = null;
      if (finalText.trim()) send(finalText);
    };
    rec.onerror = () => {
      setListening(false);
      recRef.current = null;
      setNotice("I couldn't hear that. You can type instead.");
    };
    recRef.current = rec;
    setListening(true);
    haptic.tap();
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  }

  async function buySession() {
    setCheckoutBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "diagnosis" }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || "Could not start checkout.");
      haptic.confirm();
      window.location.href = data.url;
    } catch (e) {
      setNotice(e.message);
      setCheckoutBusy(false);
    }
  }

  function autoGrow(e) {
    const el = e.target;
    el.style.height = "";
    el.style.height = Math.min(140, el.scrollHeight) + "px";
  }

  const dispo = disposition ? DISPOSITIONS[disposition] : null;

  return (
    <section className={styles.chat} aria-label="Talk to the pod">
      <header className={styles.head}>
        <div className={styles.headLeft}>
          <StatusPill status={busy ? "occupied" : "available"} label={busy ? "Thinking" : "Listening"} />
          <span className={styles.modeTag}>{mode === "live" ? "Live model" : mode === "demo" ? "Scripted preview" : "…"}</span>
        </div>
        <div className={styles.headRight}>
          {paid ? (
            <span className={styles.paidTag}>
              <Icon name="check" /> Paid session
            </span>
          ) : freeLeft != null ? (
            <span className={styles.freeTag}>{freeLeft} free {freeLeft === 1 ? "turn" : "turns"} left</span>
          ) : null}
          {canSpeak ? (
            <button
              type="button"
              className={`${styles.iconBtn} ${voiceOut ? styles.iconOn : ""}`}
              onClick={() => {
                haptic.tap();
                setVoiceOut((v) => !v);
              }}
              aria-pressed={voiceOut}
              title="Read replies aloud"
              aria-label="Read replies aloud"
            >
              <Icon name="voice" />
            </button>
          ) : null}
        </div>
      </header>

      <div className={styles.messages} ref={listRef}>
        <ol className={styles.list}>
          {messages.map((m, i) => (
            <li key={i} className={m.role === "user" ? styles.user : styles.pod}>
              {m.role === "assistant" ? <span className={styles.avatar} aria-hidden="true" /> : null}
              <div className={styles.bubble}>
                <span className="visually-hidden">{m.role === "user" ? "You: " : "Pod: "}</span>
                {m.content}
                {m.role === "assistant" && m.disposition ? (
                  <span className={`${styles.dispoTag} ${styles["tone_" + DISPOSITIONS[m.disposition].tone]}`}>{DISPOSITIONS[m.disposition].label}</span>
                ) : null}
              </div>
            </li>
          ))}
          {busy ? (
            <li className={styles.pod} aria-live="polite">
              <span className={styles.avatar} aria-hidden="true" />
              <div className={`${styles.bubble} ${styles.typing}`}>
                <i />
                <i />
                <i />
                <span className="visually-hidden">The pod is thinking</span>
              </div>
            </li>
          ) : null}
        </ol>
        {paywall ? (
          <div className={styles.paywall} role="region" aria-label="Free preview ended">
            <span className="eyebrow">Free preview ended</span>
            <h3>Keep talking to the pod</h3>
            <p>
              A paid session unlocks 24 hours of unlimited conversation with the same triage model that runs inside the pod, in your
              browser. Every session helps fund a real pod in a place with no clinician.
            </p>
            <div className={styles.paywallBtns}>
              <button type="button" className="btn btn-primary" onClick={buySession} disabled={checkoutBusy}>
                {checkoutBusy ? "Opening checkout…" : `Start a paid session · ${priceLabel}`}
              </button>
              <button type="button" className="btn btn-ghost" onClick={restart}>
                Restart the free preview
              </button>
            </div>
            <p className={styles.small}>Payment is handled by Stripe. No account needed. Not a diagnosis, not for emergencies.</p>
          </div>
        ) : null}
      </div>

      {dispo ? (
        <div className={`${styles.banner} ${styles["tone_" + dispo.tone]}`} role="status">
          <Icon name={dispo.tone === "red" ? "siren" : dispo.tone === "amber" ? "clinicPlus" : "home"} />
          <span>{dispo.label}</span>
          {dispo.tone === "red" ? <strong>If someone is in danger right now, get emergency help first.</strong> : null}
        </div>
      ) : null}

      {notice ? (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      ) : null}

      <div className={styles.composer}>
        {options.length && !paywall ? (
          <div className={styles.options} role="group" aria-label="Quick replies">
            {options.map((o) => (
              <button
                key={o}
                type="button"
                className={styles.chip}
                onClick={() => {
                  haptic.tap();
                  send(o);
                }}
                disabled={busy}
              >
                {o}
              </button>
            ))}
          </div>
        ) : null}
        <form
          className={styles.inputRow}
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          {canListen ? (
            <button type="button" className={`${styles.mic} ${listening ? styles.micOn : ""}`} onClick={toggleListen} aria-pressed={listening} aria-label={listening ? "Stop listening" : "Speak your answer"} disabled={busy || paywall}>
              <Icon name="mic" />
            </button>
          ) : null}
          <label className={styles.inputWrap}>
            <span className="visually-hidden">Your answer</span>
            <textarea
              ref={inputRef}
              className={styles.input}
              rows={1}
              value={text}
              placeholder={listening ? "Listening…" : paywall ? "Start a session to continue" : "Speak or type…"}
              onChange={(e) => setText(e.target.value)}
              onInput={autoGrow}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              disabled={paywall}
              enterKeyHint="send"
              autoComplete="off"
            />
          </label>
          <button type="submit" className={styles.send} aria-label="Send" disabled={busy || paywall || !text.trim()}>
            <Icon name="send" />
          </button>
        </form>
        <p className={styles.disclaimer}>
          Triage guidance, not a diagnosis. Built on WHO IMCI, MSF and Hesperian guidance. In an emergency, get help now.
          {mode === "demo" ? " This preview runs a scripted flow." : ""}
        </p>
      </div>
    </section>
  );
}
