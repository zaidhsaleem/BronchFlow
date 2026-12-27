"use client";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Component, useState, useRef, useEffect, ReactNode } from "react";
import Anatomy, { breath } from "./anatomy";
import { Board, Chip } from "./chips";
import { Reference } from "./reference";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "./motion";
gsap.registerPlugin(ScrollTrigger);
const pin = new T.BoxGeometry();
const box = new RoundedBoxGeometry(1, 1, 1, 4, 0.14);
type XYZ = [number, number, number];
function Block({
  p,
  size,
  color,
  lit = false,
}: {
  p: XYZ;
  size: XYZ;
  color: string;
  lit?: boolean;
}) {
  return (
    <mesh position={p} scale={size} geometry={size[0] < 0.05 ? pin : box}>
      <meshStandardMaterial
        color={color}
        metalness={0.21}
        roughness={0.32}
        emissive={lit ? color : "#000"}
        emissiveIntensity={1.4}
      />
    </mesh>
  );
}
function Model({
  step,
  progress,
}: {
  step?: number;
  progress: { current: number };
}) {
  const logo = useLoader(T.TextureLoader, "/optimized/Logo.webp");
  logo.colorSpace = T.SRGBColorSpace;
  const device = useRef<T.Group>(null!),
    lid = useRef<T.Group>(null!),
    base = useRef<T.Group>(null!),
    led = useRef<T.PointLight>(null!);
  const reduced = useReducedMotion(),
    meet = step === undefined,
    open = !meet && step >= 0;
  const target = useRef(new T.Vector3());
  const dx = open ? ((step % 3) - 1) * 0.82 : 0,
    dy = open ? (step < 3 ? 0.35 : -0.35) : 0;
  useFrame(({ camera, clock, invalidate }, dt) => {
    const t = clock.elapsedTime,
      p = reduced ? 1 : progress.current,
      k = reduced ? 1 : 1 - Math.exp(-dt * 6),
      dock = T.MathUtils.smoothstep(p, 0.45, 0.84);
    const d = device.current;
    if (meet) {
      d.rotation.y = (1 - T.MathUtils.smoothstep(p, 0, 0.84)) * Math.PI * 2;
      const b = reduced ? 0.5 : breath(t);
      d.position.set(0, (-0.94 + b * 0.023) * dock, 1.25 - dock * 0.46);
      d.scale.setScalar(0.9 - 0.5 * dock);
      led.current.intensity = 0.014 + 0.042 * b;
    } else {
      d.rotation.y += ((open ? -0.18 : -0.33) - d.rotation.y) * k;
      d.rotation.x += ((open ? 0.26 : 0.12) - d.rotation.x) * k;
      lid.current.position.y +=
        ((open ? 2.13 : 0) - lid.current.position.y) * k;
      lid.current.position.z +=
        ((open ? 0.55 : 0) - lid.current.position.z) * k;
      base.current.position.z +=
        ((open ? -0.85 : 0) - base.current.position.z) * k;
      // Give the enclosure time to separate before framing the selected sensor.
      const zoom = open && (reduced || lid.current.position.y > 1.97);
      camera.position.lerp(
        target.current.set(
          zoom ? dx - 0.085 : 0,
          zoom ? dy - 0.06 : 0,
          zoom ? 1.91 : open ? 8.25 : 5.45,
        ),
        k,
      );
      if (
        !reduced &&
        (camera.position.distanceToSquared(target.current) > 0.000001 ||
          Math.abs(d.rotation.y - (open ? -0.18 : -0.33)) > 0.0001)
      )
        invalidate();
    }
  });
  return (
    <>
      {meet && <Anatomy reduced={!!reduced} progress={progress} />}
      <group ref={device}>
        <group ref={base}>
          <Block p={[0, 0, -0.2]} size={[3, 1.88, 0.35]} color="#bbcbd8" />
          <Block p={[0, 0, -0.033]} size={[2.94, 1.82, 0.06]} color="#46586a" />
        </group>
        <Block p={[0, 0, 0.04]} size={[2.83, 1.67, 0.085]} color="#06473e" />
        {!meet && (
          <>
            <Board />
            {Array.from({ length: 6 }, (_, i) => (
              <group
                key={i}
                position={[((i % 3) - 1) * 0.82, i < 3 ? 0.35 : -0.35, 0.12]}
              >
                {[-1, 1].map((j) =>
                  Array.from({ length: 6 }, (_, n) => (
                    <Block
                      key={j * 10 + n}
                      size={[0.044, 0.12, 0.036]}
                      p={[(n - 2.5) * 0.079, j * 0.24, 0]}
                      color="#e2bc65"
                    />
                  )),
                )}
                <Chip index={i} active={step === i} reduced={!!reduced} />
              </group>
            ))}
          </>
        )}
        <group ref={lid}>
          <pointLight
            ref={led}
            position={[-0.38, 0.63, 0.56]}
            intensity={0.019}
            distance={0.29}
            color="#21ff85"
          />
          <Block p={[0, 0, 0.26]} size={[3, 1.88, 0.43]} color="#f3f7fc" />
          <mesh position={[0, 0.01, 0.481]}>
            <planeGeometry args={[2.17, 1.19]} />
            <meshBasicMaterial transparent map={logo} />
          </mesh>
          {["#46d788", "#ffbf33", "#fc5847"].map((color, i) => (
            <Block
              key={i}
              p={[(i - 1) * 0.38, 0.63, 0.48]}
              size={[0.14, 0.055, 0.04]}
              color={color}
              lit
            />
          ))}
          <Block
            size={[0.49, 0.23, 0.066]}
            p={[0, -0.62, 0.48]}
            color="#bed3de"
          />
          <mesh position={[0, -0.62, 0.52]}>
            <torusGeometry args={[0.066, 0.012, 8, 24, 5.5]} />
            <meshBasicMaterial color="#037098" />
          </mesh>
          {Array.from({ length: 24 }, (_, i) => (
            <mesh
              key={i}
              position={[
                (i < 12 ? -1 : 1) * (1.1 + (i % 3) * 0.083),
                (Math.floor((i % 12) / 3) - 1.5) * 0.094,
                0.478,
              ]}
            >
              <circleGeometry args={[0.019, 12]} />
              <meshBasicMaterial color="#364658" />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}
class Boundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? this.props.fallback : this.props.children;
  }
}
export default function Scene({
  step,
  detail,
  reverse,
  fallback,
}: {
  step?: number;
  detail?: boolean;
  reverse?: boolean;
  fallback: ReactNode;
}) {
  const meet = step === undefined;
  const progress = useRef(1),
    root = useRef<HTMLDivElement>(null),
    reduced = useReducedMotion(),
    [visible, set] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => set(e.isIntersecting), {
      rootMargin: "120px",
    });
    observer.observe(root.current!);
    const trigger =
      meet && !reduced
        ? ScrollTrigger.create({
            trigger: root.current,
            start: "top 95%",
            end: "center 56%",
            onUpdate: (self) => (progress.current = self.progress),
          })
        : null;
    progress.current = trigger?.progress ?? 1;
    return () => {
      trigger?.kill();
      observer.disconnect();
    };
  }, [meet, reduced]);
  return (
    <div className="size-full" ref={root}>
      <Boundary fallback={fallback}>
        <Canvas
          fallback={fallback}
          frameloop={
            visible
              ? reduced || (!meet && !detail)
                ? "demand"
                : "always"
              : "never"
          }
          dpr={[1, 1.65]}
          camera={{ position: [0, 0, 6], fov: 44 }}
        >
          <ambientLight intensity={1.75} />
          <directionalLight position={[4, 6, 5]} intensity={2.6} />
          <pointLight position={[-3, 1, 2]} intensity={9} color="#9bdfff" />
          {detail && step !== undefined && step >= 0 ? (
            <Reference index={step} reduced={!!reduced} reverse={!!reverse} />
          ) : (
            <Model step={step} progress={progress} />
          )}
        </Canvas>
      </Boundary>
    </div>
  );
}
