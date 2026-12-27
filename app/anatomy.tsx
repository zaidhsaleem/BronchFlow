import * as T from "three";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
// Loft elliptical sections through a smooth profile [height, radius, offset, depth].
function loft(rows: number[][]) {
  const profile = new T.CatmullRomCurve3(
    rows.map(([y, r, x]) => new T.Vector3(r, y, x)),
  );
  const depth = new T.CatmullRomCurve3(
    rows.map(([y, , , z]) => new T.Vector3(z, y, 0)),
  );
  const geometry = new T.PlaneGeometry(1, 1, 64, 80),
    p = geometry.attributes.position;
  for (let j = 0; j <= 80; j++) {
    const { x: r, y, z: offset } = profile.getPoint(1 - j / 80),
      d = depth.getPoint(1 - j / 80).x;
    for (let i = 0; i <= 64; i++) {
      const a = (i * Math.PI) / 32;
      p.setXYZ(j * 65 + i, offset + r * Math.sin(a), y, d * Math.cos(a));
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}
const body = loft([
  [-2.2, 1.06, 0, 0.49],
  [-1.49, 1.04, 0, 0.55],
  [-0.93, 1.11, 0, 0.59],
  [-0.2, 1.24, 0, 0.63],
  [0.67, 1.48, 0, 0.7],
  [1.14, 1.72, 0, 0.53],
  [1.36, 1.52, 0, 0.46],
  [1.51, 1, 0, 0.39],
  [1.73, 0.52, 0, 0.35],
  [2.23, 0.45, 0, 0.4],
]);
const arm = loft([
  [-1.96, 0.24, 1.97, 0.2],
  [-1.15, 0.32, 1.87, 0.31],
  [-0.4, 0.37, 1.77, 0.37],
  [0.28, 0.36, 1.69, 0.37],
  [0.92, 0.44, 1.57, 0.43],
  [1.27, 0.24, 1.56, 0.25],
  [1.36, 0.01, 1.51, 0.02],
]);
const lung = loft([
  [-0.59, 0.03, 1.01, 0.04],
  [-0.48, 0.34, 0.77, 0.24],
  [-0.24, 0.46, 0.65, 0.35],
  [0.18, 0.48, 0.62, 0.4],
  [0.65, 0.39, 0.54, 0.34],
  [1.14, 0.26, 0.44, 0.24],
  [1.29, 0.09, 0.4, 0.11],
  [1.31, 0.01, 0.39, 0.01],
]);
const strap = loft([
  [-1.12, 1.108, 0, 0.602],
  [-0.95, 1.134, 0, 0.614],
  [-0.78, 1.16, 0, 0.629],
]);
const rim = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader: `
varying vec3 v;varying float y;
void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=normalMatrix*normal;y=position.y;gl_Position=projectionMatrix*p;}`,
  fragmentShader: `
varying vec3 v; varying float y;
void main(){float edge=pow(1.-abs(normalize(v).z),2.);float a=smoothstep(-2.16,-.85,y)*(1.-smoothstep(1.82,2.24,y));
gl_FragColor=vec4(mix(vec3(.13,.5,.73),vec3(.4,.95,1.),edge),a*(.18+.63*edge+.16*max(0.,v.y)));}`,
});
const curve = (points: number[][]) =>
  new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
const collar = new T.TubeGeometry(
  curve([
    [0.08, 1.22, 0.54],
    [0.6, 1.35, 0.47],
    [1.17, 1.32, 0.31],
    [1.58, 1.27, 0.18],
  ]),
  32,
  0.016,
  8,
);
const tubes: T.BufferGeometry[] = [];
const paths: T.CatmullRomCurve3[] = [];
function branch(points: number[][], r: number) {
  const line = curve(points);
  paths.push(line);
  const tube = new T.TubeGeometry(line, 16, r, 6);
  const p = tube.attributes.position,
    v = new T.Vector3();
  for (let i = 0; i <= 16; i++) {
    const center = line.getPointAt(i / 16);
    for (let j = 0; j < 7; j++) {
      const k = i * 7 + j;
      v.fromBufferAttribute(p, k).lerp(center, (0.54 * i) / 16);
      p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  tubes.push(tube);
}
branch(
  [
    [0, 1.92, 0.51],
    [0, 1.33, 0.58],
    [0, 0.75, 0.67],
  ],
  0.067,
);
for (const side of [-1, 1]) {
  const add = (r: number, ...points: number[][]) =>
    branch(
      points.map(([x, y]) => [x * side, y, 0.67 - 0.06 * x]),
      r,
    );
  add(0.05, [0, 0.75], [0.15, 0.58], [0.42, 0.42], [0.62, 0.11], [0.76, -0.29]);
  add(0.031, [0.31, 0.49], [0.39, 0.72], [0.38, 0.95], [0.43, 1.17]);
  add(0.023, [0.39, 0.75], [0.54, 0.88], [0.61, 1]);
  add(0.022, [0.39, 0.69], [0.29, 0.82], [0.26, 0.98]);
  add(0.028, [0.42, 0.42], [0.66, 0.51], [0.79, 0.65]);
  add(0.021, [0.59, 0.48], [0.63, 0.65], [0.6, 0.78]);
  add(0.024, [0.47, 0.37], [0.42, 0.13], [0.29, -0.19]);
  add(0.02, [0.42, 0.12], [0.51, -0.04], [0.53, -0.27]);
  add(0.026, [0.58, 0.19], [0.8, 0.21], [0.96, 0.3]);
  add(0.016, [0.8, 0.21], [0.89, 0.1], [0.99, 0.09]);
  add(0.022, [0.69, -0.06], [0.89, -0.14], [1, -0.32]);
  add(0.016, [0.74, -0.21], [0.65, -0.31], [0.62, -0.4]);
}
const tree = mergeGeometries(tubes);
const point = new T.Vector3();
export function breath(t: number) {
  const v = t % 4;
  return 0.5 - 0.5 * Math.cos(Math.PI * (v < 1.65 ? v / 1.65 : (4 - v) / 2.35));
}
export default function Anatomy({
  reduced,
  progress,
}: {
  reduced: boolean;
  progress: { current: number };
}) {
  const halo = useRef<T.MeshBasicMaterial>(null!),
    lobes = useRef<T.Group>(null!),
    dots = useRef<T.Group>(null!),
    band = useRef<T.Group>(null!),
    pulse = useRef<T.Group>(null!);
  useFrame(({ clock }) => {
    const t = reduced ? 1.4 : clock.elapsedTime,
      b = breath(t),
      d = T.MathUtils.smoothstep(progress.current, 0.69, 0.9);
    lobes.current.scale.setScalar(0.001 + d * (0.965 + b * 0.048));
    halo.current.opacity = 0.17 + b * 0.18;
    band.current.scale.setScalar(0.001 + 0.999 * d);
    band.current.position.y = 0.023 * b;
    dots.current.visible = !reduced;
    dots.current.children.forEach((m, i) => {
      const delay = i === 0 ? 0 : (1.9 - paths[i].points[0].y) * 0.57;
      const u = ((t % 4) - delay) / (i === 0 ? 0.7 : 0.87);
      m.visible = u >= 0 && u <= 1;
      if (m.visible) {
        paths[i].getPoint(u, point);
        m.position.copy(point);
        m.position.z += 0.06;
        m.scale.setScalar(0.028 * Math.sin(u * Math.PI));
      }
    });
    pulse.current.children.forEach((m, i) => {
      const x = (i - 42) / 42;
      m.scale.y =
        0.015 +
        (0.13 + b * 0.32) *
          Math.exp(-x * x * 4) *
          (0.58 + 0.42 * Math.sin(x * 14 - (t * Math.PI) / 2));
    });
  });
  return (
    <>
      <mesh geometry={body} material={rim} />
      {[-1, 1].map((i) => (
        <group key={i} scale-x={i}>
          <mesh geometry={arm} material={rim} />
          <mesh geometry={collar}>
            <meshBasicMaterial color="#83dcee" transparent opacity={0.42} />
          </mesh>
        </group>
      ))}
      <group ref={band}>
        <mesh geometry={strap}>
          <meshStandardMaterial color="#334259" roughness={0.78} />
        </mesh>
        <mesh position={[0, -1, 0.631]} scale={[0.72, 0.45, 1]}>
          <circleGeometry args={[1, 48]} />
          <meshBasicMaterial color="#000813" transparent opacity={0.43} />
        </mesh>
      </group>
      <group ref={lobes}>
        {[-1, 1].map((i) => (
          <group key={i} scale-x={i}>
            <mesh geometry={lung} position-z={0.2}>
              <meshPhongMaterial
                color="#00c7bb"
                emissive="#006b77"
                shininess={18}
                transparent
                opacity={0.36}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}
        <mesh geometry={tree}>
          <meshBasicMaterial color="#a4fff9" />
        </mesh>
        <mesh geometry={tree} scale={[1.012, 1.012, 1.01]}>
          <meshBasicMaterial
            ref={halo}
            color="#14efff"
            blending={T.AdditiveBlending}
            transparent
            depthWrite={false}
          />
        </mesh>
        <group ref={dots}>
          {paths.map((_, i) => (
            <mesh key={i}>
              <sphereGeometry args={[1, 8, 8]} />
              <meshBasicMaterial color="white" />
            </mesh>
          ))}
        </group>
        <group ref={pulse}>
          {Array.from({ length: 85 }, (_, i) => (
            <mesh key={i} position={[(i - 42) * 0.039, -1.75, 0.74]}>
              <boxGeometry args={[0.021, 1, 0.01]} />
              <meshBasicMaterial
                color="#57fff0"
                transparent
                opacity={1 - Math.abs(i - 42) / 46}
                blending={T.AdditiveBlending}
              />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}
