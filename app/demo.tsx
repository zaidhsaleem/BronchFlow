import { useEffect, useState, useRef } from "react";
import { Activity, Wind, Bell, Lightbulb, RotateCcw } from "lucide-react";
const scenarios = ["Calm Rest", "High Pollen", "Brisk Jog"];
const features = [
  ["Green / Yellow / Red LEDs", "Instant color status at a glance"],
  ["Breathing Rate", "Tracks breaths per minute live"],
  ["Trigger Sensitivity", "Detects early airway stress"],
  ["Early Alerts", "Warns you before a flare-up"],
];
export default function Demo() {
  const [level, select] = useState(0),
    [round, restart] = useState(0),
    [held, press] = useState(false),
    [won, win] = useState(false);
  const card = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    hold = useRef(false),
    button = useRef<HTMLButtonElement>(null);
  function steady(value: boolean) {
    hold.current = value;
    press(value);
  }
  function reset(i: number) {
    select(i);
    steady(false);
    win(false);
    restart((r) => r + 1);
  }
  useEffect(() => {
    const root = card.current!,
      wave = canvas.current!,
      ctx = wave.getContext("2d")!;
    const marker = root.querySelector<HTMLElement>(".marker")!,
      output = root.querySelector("output")!,
      timer = root.querySelector("time")!;
    let x = [38, 62, 83][level],
      time = 0,
      last = 0,
      phase = 0,
      id = 0,
      done = false;
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    function tick(now: number) {
      const reduced = media.matches;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      phase += dt;
      const goal = hold.current ? [23, 27, 32][level] : [38, 62, 90][level];
      x +=
        (goal + (reduced ? 0 : Math.sin(phase * 2.4) * (level + 1) * 1.6) - x) *
        (1 - Math.exp(-dt * 2.25));
      const zone = x < 40 ? 0 : x < 70 ? 1 : 2;
      time = hold.current && x >= 12 && x <= 36 ? Math.min(5, time + dt) : 0;
      if (root.dataset.zone !== String(zone)) root.dataset.zone = String(zone);
      marker.style.left = x + "%";
      const reading =
        Math.round(9 + x * 0.23) + " bpm · " + ["Green", "Yellow", "Red"][zone];
      if (output.textContent !== reading) output.textContent = reading;
      const seconds = (Math.floor(time * 10) / 10).toFixed(1);
      if (timer.textContent !== seconds) timer.textContent = seconds;
      const t = reduced ? 0 : phase;
      ctx.clearRect(0, 0, 800, 96);
      ctx.beginPath();
      for (let a = 0; a <= 800; a += 2) {
        const f = a * 0.016 - t * 2;
        const y =
          zone === 0
            ? Math.sin(f) * 19
            : zone === 1
              ? Math.sin(f * 1.7) * 26
              : Math.sin(f * 2.9) * 22 +
                Math.sin(f * 6) * 9 +
                Math.cos(f * 9) * 5;
        ctx.lineTo(a, 48 + y * Math.sin((a * Math.PI) / 800));
      }
      ctx.strokeStyle = ["#52f8c6", "#ffda63", "#ff706e"][zone];
      ctx.lineWidth = 3;
      ctx.stroke();
      if (time >= 5) {
        done = true;
        win(true);
        steady(false);
        return;
      }
      id = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(id);
      last = 0;
      if (e.isIntersecting && !done) id = requestAnimationFrame(tick);
      else steady(false);
    });
    observer.observe(root);
    function release() {
      steady(false);
    }
    function key(e: KeyboardEvent) {
      if (e.code === "Space" && e.type === "keyup" && hold.current) {
        e.preventDefault();
        steady(false);
        return;
      }
      if (
        e.code === "Space" &&
        done &&
        e.repeat &&
        e.target === document.body
      ) {
        e.preventDefault();
        return;
      }
      if (e.code !== "Space" || e.altKey || e.ctrlKey || e.metaKey || done)
        return;
      if (e.target !== document.body && e.target !== button.current) return;
      const bounds = root.getBoundingClientRect();
      if (
        e.target !== button.current &&
        (bounds.top > innerHeight * 0.6 || bounds.bottom < innerHeight * 0.4)
      )
        return;
      e.preventDefault();
      steady(e.type === "keydown");
    }
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", release);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", release);
    };
  }, [level, round]);
  return (
    <section className="dark demo" id="demo">
      <small>How Bronchflow Helps</small>
      <h2>
        Meet <em>Bronchflow.</em> Breathe, test, and catch triggers early.
      </h2>
      <div className="split">
        <div className="console" ref={card} data-zone="1">
          <div className="scenarios">
            {scenarios.map((name, i) => (
              <button
                key={name}
                aria-pressed={level === i}
                onClick={(event) => {
                  reset(i);
                  if (event.detail)
                    button.current?.focus({ preventScroll: true });
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="strap">
            <div className="wear">
              <div className="lights">
                <i />
                <i />
                <i />
              </div>
              <img alt="BronchFlow" src="/optimized/Logo.webp" />
              <div>⏻</div>
            </div>
          </div>
          <div className="flex justify-between items-center gap-2">
            <small>Breath rate</small>
            <output aria-live="off" />
          </div>
          <div className="range">
            <div />
            <i className="marker" />
          </div>
          <div className="flex justify-between text-xs">
            <span>Green</span>
            <span>Yellow</span>
            <span>Red</span>
          </div>
          <canvas aria-hidden="true" width={800} height={96} ref={canvas} />
          <div aria-live={won ? "polite" : "off"}>
            {won ? (
              "You did it! 5 seconds in the green."
            ) : (
              <>
                IN THE GREEN · <time>0.0</time> / 5.0 s
              </>
            )}
          </div>
          <div className="flex gap-2 mt-4">
            <button
              key={won ? "replay" : "play"}
              ref={button}
              className="primary grow"
              style={{ touchAction: "none", userSelect: "none" }}
              onPointerDown={(e) => {
                if (won) return reset(level);
                e.currentTarget.setPointerCapture(e.pointerId);
                steady(true);
              }}
              onPointerUp={() => steady(false)}
              onLostPointerCapture={() => steady(false)}
              onPointerCancel={() => steady(false)}
              onBlur={() => steady(false)}
              onContextMenu={(e) => e.preventDefault()}
              onClick={(e) => {
                if (won && e.detail === 0) reset(level);
              }}
            >
              {won
                ? "Play again"
                : held
                  ? "Keep holding…"
                  : "Hold to steady · Space"}
            </button>
            <button
              className="reset"
              aria-label="Reset demo"
              onClick={() => reset(level)}
            >
              <RotateCcw size={18} />
            </button>
          </div>
          <p>
            Interactive demo. Simulation showing how Bronchflow responds to
            breathing changes. Readings are illustrative.
          </p>
        </div>
        <div>
          <p>
            Bronchflow straps comfortably around the chest to monitor breathing
            patterns. Green, yellow and red lights are designed to flag changes
            that may precede a flare-up.
          </p>
          <div className="metrics">
            {features.map(([a, b], i) => {
              const Icon = [Lightbulb, Activity, Wind, Bell][i];
              return (
                <div key={a}>
                  <Icon />
                  <h3>{a}</h3>
                  {b}
                </div>
              );
            })}
          </div>
          <p>
            Choose a trigger and hold the button or Space to keep the marker in
            the outlined green zone for five seconds.
          </p>
        </div>
      </div>
    </section>
  );
}
