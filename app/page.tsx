"use client";
import { useState, useCallback, useEffect, useRef } from "react";
import Scene from "./visual";
import { useReducedMotion } from "./motion";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  Activity,
  Bell,
  Brain,
  HeartPulse,
  Wind,
  Menu,
  X,
  Pause,
  Play,
  Check,
  ShieldCheck,
  Battery,
  Cloud,
  Cpu,
  Radio,
  Feather,
} from "lucide-react";
import Demo from "./demo";
import Roadmap from "./roadmap";
import Intro from "./intro";
import copy from "./copy.json";

const links = [
  "Home",
  "Features",
  "How It Works",
  "Technology",
  "For Healthcare",
  "About",
  "Contact",
];
const ids = [
  "home",
  "features",
  "how-it-works",
  "technology",
  "healthcare",
  "about",
  "contact",
];
const portraits: string[] = JSON.parse(
  process.env.NEXT_PUBLIC_PORTRAITS ?? "[]",
);
function Portrait({ name }: { name: string }) {
  const key = name.split(" ")[0].toLowerCase();
  const file = portraits.find((path) =>
    path.toLowerCase().startsWith(key + "."),
  );
  return (
    <div className={"portrait " + key}>
      {file ? (
        <img src={"/about/" + file} alt={name} loading="lazy" />
      ) : (
        <span aria-hidden>
          {name
            .split(" ")
            .map((part) => part[0])
            .join("")}
        </span>
      )}
    </div>
  );
}
const people = [
  [
    "Zaidh Saleem",
    "Team Lead & Systems Architect",
    "zaidhsaleem",
    "zaidhsaleem",
  ],
  [
    "Abinayaa Jaishanker",
    "Core Engineer & Product Strategy",
    "abinayaajaishanker",
    "Abi-Jaish",
  ],
  [
    "Lasidara Kathireskumar",
    "Core Engineer & Web Systems",
    "lasidara-k",
    "lasidarak",
  ],
  [
    "Dury Annsenu Pushparajah",
    "Core Engineer & Software Development",
    "dury-annsenu-pushparajah",
    "DuryPushparajah",
  ],
  [
    "Thivya Ganeshwararajah",
    "Core Engineer & Research",
    "thivya-ganeshwararajah-60ab1b366",
    "thivya7",
  ],
];
const sensors = [
  [
    "Thermal Sensing",
    "TMP117",
    "High-accuracy skin & ambient temperature sensor for fever and airway inflammation tracking",
  ],
  [
    "Optical Biometric Sensing",
    "ADPD4100",
    "Multi-modal photometric front-end for SpO₂ and peripheral perfusion",
  ],
  [
    "Biosignal & PPG Sensing",
    "AS7058",
    "Clinical optical biosignal sensor for heart rate variability and respiratory effort",
  ],
  [
    "Motion & Respiratory Kinematics",
    "BMA401",
    "Ultra-low-power 3-axis accelerometer measuring chest wall expansion, breathing rate, and posture",
  ],
  [
    "Acoustic Wheeze Detection",
    "IM69D130",
    "High-SNR digital MEMS microphone capturing subtle airway wheezes and cough acoustics",
  ],
  [
    "Environmental Trigger Sensing",
    "SHT45",
    "Precision relative humidity and ambient temperature sensor detecting asthma-triggering air conditions",
  ],
];
const photos = [
  "10y girl",
  "20y girl",
  "35y man",
  "60y man",
  "80y lady",
  "80y man",
];
function Brand() {
  return (
    <a href="#home" className="brand">
      <img src="/optimized/Logo.webp" alt="BronchFlow" />
    </a>
  );
}
function Grid({ start, end }: { start: number; end: number }) {
  return (
    <div className="grid md:grid-cols-3 gap-4 mt-10">
      {copy.slice(start, end).map(([title, body, ...items], i) => {
        const Icon = (
          start === 18
            ? [Radio, Cpu, ShieldCheck, Battery, Feather, Cloud]
            : [Activity, Wind, Brain, Bell, HeartPulse, Feather]
        )[i];
        return (
          <article key={title}>
            <Icon />
            <h3>{title}</h3>
            <p>{body}</p>
            {start === 0 && (
              <p>
                {i === 2
                  ? copy[9].join(" · ")
                  : i === 1
                    ? "Detect asthma triggers before symptoms worsen."
                    : copy[[6, 7, 7, 8, 10, 11][i]][1]}
              </p>
            )}
            {items.map((a) => (
              <div key={a} className="flex items-center gap-2 mt-3 text-sm">
                <Check size={16} />
                {a}
              </div>
            ))}
          </article>
        );
      })}
    </div>
  );
}
function Stats() {
  const ref = useRef<HTMLDivElement>(null),
    [progress, set] = useState(1);
  useEffect(() => {
    if (
      !window.IntersectionObserver ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let id = 0;
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function tick(now: number) {
        const p = Math.min(1, Math.max(0, (now - start) / 1200));
        set(1 - (1 - p) ** 3);
        if (p < 1) id = requestAnimationFrame(tick);
      }
      id = requestAnimationFrame(tick);
    });
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(id);
    };
  }, []);
  return (
    <div ref={ref} className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-12">
      {[300, 2.5, 179, 455].map((n, i) => (
        <div key={n}>
          <strong className="block text-4xl lg:text-6xl text-teal-600 mb-4">
            {(n * progress).toFixed(i === 1 ? 1 : 0)}
            {["M+", "M", "K", "K"][i]}
          </strong>
          {
            [
              "People worldwide affected by asthma",
              "Sri Lankans living with asthma",
              "Hospital admissions every year",
              "Deaths attributed to asthma each year",
            ][i]
          }
        </div>
      ))}
    </div>
  );
}
function Explore({ tech = false }: { tech?: boolean }) {
  const [step, set] = useState(tech ? -1 : 0),
    last = useRef(0);
  const [mode, show] = useState<"auto" | "layout" | "detail">("auto");
  const [opened, open] = useState(false);
  const [reverse, flip] = useState(false);
  const reduce = useReducedMotion();
  const selected = tech && step >= 0;
  useEffect(() => {
    flip(false);
    if (!selected) {
      open(false);
      show("auto");
      return;
    }
    if (reduce) return;
    const timer = setTimeout(() => open(true), 1500);
    return () => clearTimeout(timer);
  }, [selected, step, reduce]);
  const detail =
    selected && (mode === "auto" ? reduce || opened : mode === "detail");
  const stage = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    function change(e: WheelEvent) {
      if (
        e.ctrlKey ||
        !el ||
        !e.deltaY ||
        Math.abs(e.deltaY) < 6 ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
      )
        return;
      const rect = el.getBoundingClientRect();
      if (rect.top < 60 || rect.bottom > innerHeight + 10) return;
      const next = step + Math.sign(e.deltaY);
      if (next > 5 || next < -1) return;
      e.preventDefault();
      if (Date.now() - last.current < 480) return;
      last.current = Date.now();
      set(next);
    }
    el.addEventListener("wheel", change, { passive: false });
    return () => el.removeEventListener("wheel", change);
  }, [step]);
  const go = (n: number) => set((n + 6) % 6);
  const item = tech ? sensors[step] : copy[12 + step];
  return (
    <div className="split mt-10">
      {tech ? (
        <div className="relative">
          <button
            className="stage"
            aria-label="Explore next sensor"
            onClick={() => go(step + 1)}
            ref={stage}
          >
            <Scene
              step={step}
              detail={detail}
              reverse={reverse && step === 4}
            />
          </button>
          {selected && (
            <>
              <div className="views">
                <button aria-pressed={!detail} onClick={() => show("layout")}>
                  Device layout
                </button>
                <button aria-pressed={detail} onClick={() => show("detail")}>
                  Close-up
                </button>
              </div>
              {detail && (
                <div className="caption">
                  {
                    [
                      "TMP117 package",
                      "ADPD4100 evaluation board",
                      "AS7058 package",
                      "BMA401 illustration",
                      "IM69D130 microphone",
                      "SHT45 breakout board",
                    ][step]
                  }
                  {step === 4 && (
                    <button onClick={() => flip(!reverse)}>
                      {reverse ? "View top" : "Flip over"}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <img
          className="rounded-3xl w-full"
          width="1536"
          height="1024"
          loading="lazy"
          src={
            "/optimized/" +
            ["gym", "OLD_run", "Kid", "couple", "gym", "Kid"][step] +
            ".webp"
          }
          alt="Wearing BronchFlow"
        />
      )}
      <div>
        <div className="flex flex-wrap gap-2">
          {(tech
            ? sensors.map((a) => a[1])
            : ["Wear", "Monitor", "Analyze", "Insights", "Alerts", "Share"]
          ).map((a, i) => (
            <button
              className="pill"
              aria-pressed={step === i}
              key={a}
              onClick={() => set(i)}
            >
              {a}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="min-h-56 pt-8">
          <small>
            {step < 0
              ? "Device overview"
              : "0" + (step + 1) + " / 06  " + (tech ? item[0] : "")}
          </small>
          <h3>{step < 0 ? "Inside BronchFlow" : item[tech ? 1 : 0]}</h3>
          <p>
            {step < 0
              ? "Press the device to open the enclosure and explore six sensors."
              : item[tech ? 2 : 1]}
          </p>
        </div>
        <div className="flex flex-wrap stepControls gap-2">
          <button className="pill" onClick={() => go(step < 0 ? 5 : step - 1)}>
            <ArrowLeft size={16} /> Previous
          </button>
          <button className="primary" onClick={() => go(step + 1)}>
            Next <ArrowRight size={16} />
          </button>
          {tech && step >= 0 && <button onClick={() => set(-1)}>Reset</button>}
        </div>
      </div>
    </div>
  );
}
function Contact() {
  const [state, set] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        if (state === "Saving…") return;
        const data = Object.fromEntries(new FormData(f));
        if (!String(data.name).trim() || !String(data.message).trim()) {
          set("Please enter your name and message.");
          return;
        }
        set("Saving…");
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
            signal: AbortSignal.timeout(15000),
          });
          if (res.status !== 201) throw Error();
          if (
            JSON.stringify(Object.fromEntries(new FormData(f))) ===
            JSON.stringify(data)
          )
            f.reset();
          set("Thank you. Your message has been received.");
        } catch {
          set("Unable to save. Check your details or email us directly.");
        }
      }}
    >
      <h3>Send Us a Message</h3>
      {["Full Name", "Email Address", "Phone Number (optional)"].map((a, i) => (
        <label key={a}>
          {a}
          <input
            name={["name", "email", "phone"][i]}
            type={["text", "email", "tel"][i]}
            autoComplete={["name", "email", "tel"][i]}
            pattern={i === 1 ? "[^@ ]+@[^@ .]+([.][^@ .]+)+" : undefined}
            required={i !== 2}
            maxLength={160}
          />
        </label>
      ))}
      <label>
        Message
        <textarea maxLength={4000} required name="message" />
      </label>
      <button className="primary" disabled={state === "Saving…"}>
        Send Message <ArrowRight size={16} />
      </button>
      <p role="status">{state}</p>
    </form>
  );
}
export default function Page() {
  const [ready, set] = useState(false),
    [menu, toggle] = useState(false),
    [active, mark] = useState(0),
    [paused, pause] = useState(false);
  const reduced = useReducedMotion(),
    [reveal, pop] = useState(false),
    finish = useCallback(() => {
      pop(
        !location.hash &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
      set(true);
    }, []),
    video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (reduced) {
      finish();
      pause(true);
    }
  }, [reduced, finish]);
  useEffect(() => {
    if (!ready) return;
    const hash = location.hash;
    if (hash)
      document.fonts.ready.then(() => {
        if (location.hash === hash)
          document
            .getElementById(hash.slice(1))
            ?.scrollIntoView({ behavior: "instant" });
      });
    function track() {
      mark(
        ids.reduce(
          (a, id, i) =>
            document.getElementById(id)!.getBoundingClientRect().top <
            Math.max(128, innerHeight * 0.35)
              ? i
              : a,
          0,
        ),
      );
    }
    function close(e: KeyboardEvent) {
      if (e.key === "Escape" && document.querySelector("nav.open")) {
        toggle(false);
        document.querySelector<HTMLButtonElement>(".drawer")?.focus();
      }
    }
    function dismiss(e: Event) {
      if (!(e.target as Element)?.closest?.("header")) toggle(false);
    }
    function resize() {
      if (innerWidth > 1100) toggle(false);
      track();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    window.addEventListener("resize", resize);
    track();
    window.addEventListener("scroll", track);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("scroll", track);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", close);
    };
  }, [ready]);
  useEffect(() => {
    let cancelled = false;
    const player = video.current;
    if (!player) return;
    function play() {
      player?.play().catch(() => {
        if (!cancelled) pause(true);
      });
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || paused) player.pause();
      else play();
    });
    observer.observe(player);
    if (paused) player.pause();

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [ready, paused]);
  const nav = links.map((a, i) => (
    <a
      key={a}
      aria-current={active === i ? "location" : undefined}
      href={"#" + ids[i]}
    >
      {a}
    </a>
  ));
  return (
    <>
      {!ready && <Intro finish={finish} />}
      <motion.div
        inert={!ready}
        initial={false}
        onAnimationComplete={() => {
          if (reveal) pop(false);
        }}
        animate={
          reveal && !reduced ? { scale: [0.96, 1.007, 1] } : { scale: 1 }
        }
        transition={{
          duration: reduced ? 0 : 0.42,
          ease: "easeOut",
        }}
        style={{ transformOrigin: "top" }}
      >
        <header
          onClick={(e) => {
            if ((e.target as Element).closest("a")) toggle(false);
          }}
        >
          <Brand />
          <nav id="navigation" aria-label="Main" className={menu ? "open" : ""}>
            {nav}
          </nav>
          <a className="primary" href="#contact">
            Get Started <ArrowRight size={16} />
          </a>
          <button
            className="drawer"
            aria-label="Menu"
            aria-controls="navigation"
            aria-expanded={menu}
            onClick={() => {
              toggle(!menu);
              if (!menu)
                requestAnimationFrame(() =>
                  document
                    .querySelector<HTMLAnchorElement>("nav.open a")
                    ?.focus({ preventScroll: true }),
                );
            }}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>
        <main>
          <section id="home">
            <div className="film">
              {ready && (
                <video
                  ref={video}
                  poster="/poster.jpg"
                  autoPlay={!reduced && !paused}
                  preload={reduced ? "none" : "metadata"}
                  muted
                  loop
                  playsInline
                  aria-label="Rotating view of the BronchFlow chest monitor"
                >
                  <source
                    src="/optimized/rotation.webm"
                    type='video/webm; codecs="vp9"'
                  />
                  <source
                    src="/video/Copy of Bronchflow.mp4"
                    type="video/mp4"
                  />
                </video>
              )}
            </div>
            <div className="hero">
              <small>
                <Activity size={18} /> Intelligent asthma monitoring
              </small>
              <h1>
                Breathe Better.
                <br />
                <span>Live Better.</span>
              </h1>
              <p>
                BronchFlow is an intelligent chest-worn device that monitors
                your respiratory health in real-time and helps detect asthma
                early.
              </p>
              <div className="flex gap-3 mt-8">
                <a className="primary" href="#meet">
                  Learn More <ArrowRight size={18} />
                </a>
                <a className="pill" href="#how-it-works">
                  How It Works
                </a>
              </div>
            </div>
            <button
              className="play"
              aria-label={
                paused ? "Play video and gallery" : "Pause video and gallery"
              }
              onClick={() => pause(!paused)}
            >
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </button>
          </section>
          <div className="strip">
            {[Activity, Brain, Bell, Radio].map((Icon, i) => (
              <div key={i}>
                <Icon />
                {
                  [
                    "Real-time Monitoring",
                    "AI-Powered Insights",
                    "Instant Alerts",
                    "Smart App Connectivity",
                  ][i]
                }
              </div>
            ))}
          </div>
          <section>
            <small>The Challenge</small>
            <h2>Asthma Doesn't Wait.</h2>
            <p>
              Millions live without continuous insight into their respiratory
              health until it's too late. BronchFlow changes that.
            </p>
            <Stats />
          </section>
          <section className="dark split" id="meet">
            <div>
              <small>Meet BronchFlow</small>
              <h2>
                Smarter Monitoring.
                <br />
                Better Outcomes.
              </h2>
              <p>
                An intelligent chest-worn device that continuously tracks your
                respiratory health, identifies early warning signs, and shares
                insights with the people who care about your wellbeing.
              </p>
              <div className="mt-7 border-t border-white/20 pt-5">
                <small>Live Monitoring · Example</small>
                <div className="flex flex-wrap gap-6 mt-4 text-sm">
                  {["Breath Rate", "Air Quality", "Risk Score"].map((s, i) => (
                    <div key={s}>
                      {s}
                      <b className="block text-xl mt-1">
                        {["16 bpm", "92 AQI", "Low"][i]}
                      </b>
                    </div>
                  ))}
                </div>
              </div>
              <a href="#how-it-works" className="primary mt-7">
                See How It Works <ArrowRight size={18} />
              </a>
            </div>
            <div className="stage">
              <Scene />
            </div>
          </section>
          <section id="features">
            <small>Why BronchFlow</small>
            <h2>Everything you need to take control.</h2>
            <p>
              Six powerful capabilities working together to keep your
              respiratory health on track.
            </p>
            <Grid start={0} end={6} />
          </section>
          <div
            className="overflow-hidden"
            role="region"
            aria-label="BronchFlow lifestyle gallery"
            tabIndex={reduced ? 0 : undefined}
          >
            <div className={"roll " + (paused ? "paused" : "")}>
              {(reduced ? photos : [...photos, ...photos]).map((a, i) => (
                <img
                  loading="lazy"
                  key={i}
                  alt={
                    i < 6 ? "BronchFlow chest monitor worn over clothing" : ""
                  }
                  src={"/optimized/" + a + ".webp"}
                />
              ))}
            </div>
          </div>
          <section id="how-it-works">
            <small>How BronchFlow Works</small>
            <h2>Simple. Intelligent. Always Connected.</h2>
            <p>
              Six steps from device to doctor designed to disappear into your
              routine.
            </p>
            <Explore />
            <a className="primary mt-8" href="#demo">
              Try the breathing demo <ArrowRight size={16} />
            </a>
          </section>
          <Demo />
          <section id="technology" className="ice">
            <small>Technology</small>
            <h2>Built on clinical-grade sensing.</h2>
            <p>
              Illustrative 3D sensor layout. Hardware, software, and AI —
              engineered together for accuracy, comfort, and trust.
            </p>
            <Explore tech />
            <Grid start={18} end={24} />
          </section>
          <section id="healthcare">
            <small>For Healthcare</small>
            <h2>Better data. Better conversations. Better care.</h2>
            <p>
              BronchFlow gives clinicians, caregivers, and researchers a
              continuous window into the patient experience.
            </p>
            <Grid start={24} end={27} />
            <Roadmap />
          </section>
          <section id="about" className="ice">
            <small>About BronchFlow</small>
            <h2>The People Behind BronchFlow</h2>
            <p>
              Our journey began with one question — what if asthma attacks
              didn't have to be surprises? Our mission is to help individuals
              detect potential asthma risks before symptoms become emergencies.
            </p>
            <div className="affiliations">
              <div className="institutionMarks">
                <img src="/about/atp.svg" alt="Agile Team Project" />
                <img
                  src="/about/iit.png"
                  alt="Informatics Institute of Technology"
                />
                <img
                  src="/about/westminster.svg"
                  alt="University of Westminster"
                />
              </div>
              <div>
                <small>Agile Team Project</small>
                <strong>
                  Informatics Institute of Technology (IIT) · University of
                  Westminster
                </strong>
              </div>
            </div>
            <div className="teamGrid">
              {people.map(([n, r, l, g]) => (
                <article key={n} className="person">
                  <Portrait name={n} />
                  <h3>{n}</h3>
                  <p>{r}</p>
                  <div className="mt-auto flex gap-4 text-sm text-teal-700 font-bold">
                    {[
                      "https://www.linkedin.com/in/" + l,
                      "https://github.com/" + g,
                    ].map((href, i) => (
                      <a
                        key={href}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {i ? "GitHub" : "LinkedIn"} ↗
                      </a>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
          <section className="dark">
            <h2>Ready to Breathe Smarter?</h2>
            <p>
              Join the future of connected respiratory care for patients,
              doctors, and caregivers.
            </p>
            <div className="flex gap-3 mt-6">
              <a className="primary" href="#technology">
                Explore BronchFlow
              </a>
              <a className="pill" href="#demo">
                Try Demo
              </a>
            </div>
          </section>
          <section id="contact" className="split">
            <div>
              <small>Contact BronchFlow</small>
              <h2>We'd Love to Hear From You</h2>
              <p>
                Whether you're a patient, a clinician, or a partner our team is
                here to help.
              </p>
              <a href="mailto:bronchflow@gmail.com">bronchflow@gmail.com</a>
              <p>
                <a href="tel:+94760418513">+94 76 041 8513</a> ·{" "}
                <a href="tel:+94779119399">+94 77 911 9399</a>
              </p>
              8/3 Kirulapone Ave, Colombo-05, Sri Lanka
              <p>Mon–Fri · 9.00 AM – 5.00 PM</p>
            </div>
            <Contact />
          </section>
        </main>
        <footer>
          <Brand />
          <p>
            Intelligent asthma monitoring for a healthier, more connected world.
          </p>
          <div className="flex flex-wrap gap-5">{nav}</div>
          <p>© 2026 BronchFlow. All rights reserved.</p>
        </footer>
      </motion.div>
    </>
  );
}
