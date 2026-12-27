import { useEffect, useRef, useState } from "react";
import { ChevronsRight } from "lucide-react";
export default function Intro({ finish }: { finish: () => void }) {
  const [count, set] = useState(10);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!,
      g = c.getContext("2d"),
      start = performance.now();
    if (!g) {
      finish();
      return;
    }
    const ctx = g;
    let frame = 0,
      previous = 10;
    function draw(now: number) {
      const t = (now - start) / 1000;
      const remaining = Math.min(10, Math.max(0, Math.ceil(10 - t)));
      if (previous !== remaining) {
        previous = remaining;
        set(remaining);
      }
      if (t > 10.12) return finish();
      const ratio = Math.min(2, devicePixelRatio);
      const w = Math.round(c.clientWidth * ratio),
        h = Math.round(c.clientHeight * ratio);
      if (!w || h < 20) {
        frame = requestAnimationFrame(draw);
        return;
      }
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
      const g = ctx;
      g.resetTransform();
      g.clearRect(0, 0, w, h);
      g.translate(w / 2, h / 2);
      const s = Math.min(w / 465, h / 360);
      g.scale(s, s);
      g.globalCompositeOperation = "lighter";
      const b = Math.sin(t * 1.55);
      for (const side of [-1, 1]) {
        g.save();
        g.scale(side * (1 + b * 0.047), 1 + b * 0.03);
        const grad = g.createLinearGradient(0, 0, 180, 0);
        grad.addColorStop(0, "#aaffff");
        grad.addColorStop(0.5, "#11ebde");
        grad.addColorStop(1, "#308aff");
        g.strokeStyle = grad;
        for (let i = 0; i < 70; i++) {
          const u = i / 70,
            v = 9 * Math.sin(t * 2 + u * 6);
          g.globalAlpha = 0.11 + 0.11 * Math.cos(u * 11 + t) ** 2;
          g.lineWidth = 0.75;
          g.beginPath();
          g.moveTo(21 + u * 46, -61);
          g.bezierCurveTo(
            21 + u * 28,
            -196 + u * 99,
            151 - u * 69,
            -115 + v,
            167 - u * 40,
            78 - u * 79,
          );
          g.bezierCurveTo(
            185 - u * 75,
            199 - u * 132,
            111 + v,
            110 - u * 90,
            51,
            101 - u * 77,
          );
          g.bezierCurveTo(
            -6 + u * 74,
            93 - u * 47,
            20 + u * 44,
            11,
            21 + u * 46,
            -61,
          );
          g.stroke();
        }
        g.globalAlpha = 0.85;
        g.strokeStyle = "#83fff8";
        g.shadowColor = "#00fbff";
        g.shadowBlur = 9 * s;
        function branch(x: number, y: number, a: number, l: number, d: number) {
          const X = x + l * Math.cos(a),
            Y = y + l * Math.sin(a);
          g.lineWidth = d * d * 0.14;
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x + (X - x) * 0.4, y + (Y - y) * 0.63, X, Y);
          g.stroke();
          if (d > 1) {
            branch(X, Y, a - 0.58, l * 0.68, d - 1);
            branch(X, Y, a + 0.52, l * 0.75, d - 1);
          }
        }
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(4, -163);
        g.lineTo(4, -44);
        g.quadraticCurveTo(4, -28, 48, -6);
        g.stroke();
        branch(48, -6, 0.65, 48, 5);
        branch(48, -6, -0.95, 33, 4);
        g.restore();
      }
      g.strokeStyle = "#38dfff";
      for (let i = 0; i < 26; i++) {
        g.globalAlpha = i === 0 ? 0.88 : 0.115;
        g.lineWidth = i === 0 ? 1.6 : 0.6;
        g.beginPath();
        for (let x = -w / s / 2; x < w / s / 2; x += Math.max(2, w / s / 950)) {
          const y =
            18 +
            Math.sin(x * 0.033 - t * 2 + i * 0.09) *
              (7 + 24 * Math.exp(-((Math.abs(x) - 235) ** 2) / 6000)) +
            Math.sin(x * 0.105 - t * 3 + i * 0.13) *
              39 *
              Math.exp((-x * x) / 910);
          g.lineTo(x, y);
        }
        g.stroke();
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [finish]);
  return (
    <div className="intro">
      <div className="flex justify-between items-center w-full">
        <div className="introLogo">
          <img
            src="/optimized/Logo.webp"
            alt="BronchFlow — Breathe. Monitor. Live Better."
          />
        </div>
        <button onClick={finish}>
          Skip Intro <ChevronsRight size={17} />
        </button>
      </div>
      <canvas aria-hidden="true" ref={ref} />
      <div className="text-center">
        <small>Asthma early detection</small>
        <h2>
          {count > 7
            ? "Every breath tells a story."
            : count > 4
              ? "Subtle changes can signal an asthma attack."
              : "Breathe better. Live better."}
        </h2>
        <div
          className="timer"
          style={{
            background: "conic-gradient(#54f1df " + count * 10 + "%,#234359 0)",
          }}
        >
          <b>{count}</b>
        </div>
      </div>
    </div>
  );
}
