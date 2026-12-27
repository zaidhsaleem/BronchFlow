import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
const Scene = dynamic(() => import("./scene"), { ssr: false });
let supported: boolean | undefined;
function canRender() {
  if (supported === undefined) {
    const context = document.createElement("canvas").getContext("webgl2");
    supported = !!context;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return supported;
}
export default function Visual(props: {
  step?: number;
  detail?: boolean;
  reverse?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, set] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          set(canRender());
        }
      },
      { rootMargin: "500px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const { step, detail, reverse } = props;
  const id =
    step === undefined
      ? "meet"
      : step < 0
        ? "case"
        : detail
          ? "C" + (reverse ? 6 : step)
          : "D" + step;
  const fallback = (
    <img
      className="size-full object-contain"
      src={"/stills/" + id + ".jpg"}
      alt={
        step === undefined
          ? "BronchFlow chest strap and respiratory illustration"
          : ""
      }
      loading="lazy"
    />
  );
  return (
    <div className="size-full relative" ref={ref}>
      {load ? <Scene {...props} fallback={fallback} /> : fallback}
    </div>
  );
}
