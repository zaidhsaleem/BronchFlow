import * as T from "three";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const gold = "#e5bd64",
  silver = "#c4c8cd",
  black = "#15171c";
function build(i: number) {
  const root = new T.Group();
  const batches = new Map<string, T.BufferGeometry[]>();
  function add(
    g: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
  ) {
    g.translate(x, y, z);
    if (!batches.has(color)) batches.set(color, []);
    batches.get(color)!.push(g.index ? g.toNonIndexed() : g);
  }
  function part(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    r = 0,
  ) {
    add(
      r ? new RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
    );
  }
  function pad(x: number, y: number, r: number, z: number) {
    add(
      new T.CylinderGeometry(r, r, 0.025, 40).rotateX(Math.PI / 2),
      gold,
      x,
      y,
      z,
    );
    add(new T.CircleGeometry(0.68 * r, 40), black, x, y, z + 0.016);
  }
  function face(
    w: number,
    h: number,
    z: number,
    draw: (g: CanvasRenderingContext2D) => void,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = Math.round((1200 * h) / w);
    const g = canvas.getContext("2d")!;
    g.scale(1200 / w, 1200 / w);
    g.translate(w / 2, h / 2);
    draw(g);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    m.position.z = z;
    root.add(m);
  }
  function label(
    g: CanvasRenderingContext2D,
    text: string,
    size: number,
    x = 0,
    y = 0,
    color = "white",
  ) {
    g.fillStyle = color;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold " + size + "px Arial";
    g.fillText(text, x, y);
  }
  if (i === 1 || i === 5) {
    const evalBoard = i === 1,
      w = evalBoard ? 2.5 : 3,
      h = evalBoard ? 2.65 : 2.06;
    part(0, 0, 0, w, h, 0.11, evalBoard ? "#008347" : "#202229", 0.05);
    face(w - 0.06, h - 0.06, 0.057, (g) => {
      g.lineWidth = 0.009;
      g.strokeStyle = evalBoard ? "#58c691" : "#757574";
      for (const side of [-1, 1])
        for (let k = 0; k < 16; k++) {
          const y = (k - 8) * 0.093;
          g.beginPath();
          g.moveTo(0, y * 0.25);
          g.lineTo(side * (0.22 + 0.02 * k), y * 0.25);
          g.lineTo(side * 0.82, y);
          g.lineTo(side * 1.13, y);
          g.stroke();
        }
      if (evalBoard) {
        label(g, "ANALOG DEVICES", 0.093, 0, 0.55);
        label(g, "EVAL-ADPD4100", 0.069, 0, 0.68);
        for (let j = 0; j < 15; j++)
          label(
            g,
            ["GND", "1AC", "2AC", "3AC", "4AC"][j % 5],
            0.05,
            -0.66,
            0.97 - j * 0.14,
          );
      } else {
        label(g, "SHT45", 0.22, 0, -0.84);
        label(g, "Humidity & Temp", 0.111, 0, -0.64);
        ["VIN", "3Vo", "GND", "SCL", "SDA"].forEach((s, j) =>
          label(g, s, 0.092, (j - 2) * 0.31, j % 2 ? 0.53 : 0.91),
        );
        g.strokeStyle = "white";
        g.lineWidth = 0.06;
        g.beginPath();
        g.moveTo(-0.29, 0.22);
        g.lineTo(-0.29, -0.29);
        g.lineTo(0.29, -0.29);
        g.lineTo(0.29, 0.22);
        g.stroke();
      }
    });
    for (const s of [-1, 1]) {
      for (const t of [-1, 1])
        pad(
          s * (w / 2 - 0.21),
          t * (h / 2 - 0.21),
          evalBoard ? 0.08 : 0.18,
          0.069,
        );
      if (evalBoard) {
        for (const x of [0.86, 1.11]) {
          part(x * s, 0, 0.14, 0.155, 2.13, 0.18, black);
          for (let j = 0; j < 15; j++)
            part(
              x * s,
              (j - 7) * 0.14,
              0.24,
              0.064,
              0.067,
              0.055,
              x < 1 ? gold : "#030305",
            );
        }
      } else {
        part(1.18 * s, 0, 0.18, 0.48, 0.76, 0.27, "#efe6cf", 0.035);
        for (let n = 0; n < 5; n++)
          part(0.91 * s, (n - 2) * 0.13, 0.1, 0.16, 0.063, 0.074, silver);
      }
      for (let j = 0; j < (evalBoard ? 7 : 3); j++) {
        const y = (j - (evalBoard ? 3 : 1)) * (evalBoard ? 0.28 : 0.31),
          x = s * (evalBoard ? 0.47 : 0.63);
        part(x, y, 0.09, 0.19, 0.131, 0.065, black);
        for (let n = -1; n <= 1; n++)
          part(x + n * 0.068, y + 0.078, 0.093, 0.036, 0.05, 0.036, silver);
        part(x - 0.146 * s, y, 0.1, 0.061, 0.144, 0.06, silver);
        part(x - 0.146 * s, y, 0.108, 0.064, 0.085, 0.058, "#bf9667");
      }
    }
    if (!evalBoard)
      for (let j = -2; j <= 2; j++) pad(j * 0.31, -0.716, 0.11, 0.066);
    else
      for (let j = 0; j < 3; j++)
        part(0, 0.4 + j * 0.3, 0.098, 0.26, 0.17, 0.082, black);
    part(0, 0, 0.12, 0.212, 0.181, 0.125, black);
    if (!evalBoard) pad(0, 0, 0.032, 0.19);
  } else if (i === 4) {
    part(0, 0, 0, 2.62, 1.83, 0.097, black, 0.035);
    part(0, 0, 0.105, 2.5, 1.71, 0.138, "#b59043", 0.062);
    part(0, 0, 0.211, 2.38, 1.59, 0.21, "#d8c38a", 0.099);
    face(2.2, 1.4, 0.319, (g) => {
      label(g, "Infineon", 0.321, 0, -0.2, "#564b36");
      label(g, "IM69D130", 0.26, 0, 0.214, "#66573d");
    });
    pad(-0.51, 0, 0.57, -0.068);
    add(
      new T.CircleGeometry(0.38, 48).rotateY(Math.PI),
      black,
      -0.51,
      0,
      -0.083,
    );
    add(
      new T.CircleGeometry(0.219, 48).rotateY(Math.PI),
      gold,
      -0.51,
      0,
      -0.084,
    );
    add(
      new T.CircleGeometry(0.158, 48).rotateY(Math.PI),
      "#6a685a",
      -0.51,
      0,
      -0.085,
    );
    for (const x of [0.53, 1])
      for (const y of [-0.49, 0.49])
        part(x, y, -0.058, 0.28, 0.45, 0.025, gold);
  } else {
    const tmp = i === 0,
      d = tmp ? 0.55 : 0.28;
    part(0, 0, 0, 2.32, 2.32, d, i === 2 ? "#454346" : "#29292e", 0.026);
    face(2.24, 2.24, d / 2 + 0.003, (g) => {
      if (tmp) {
        label(g, "TMP117", 0.29, 0, -0.79);
        label(g, "TEXAS INSTRUMENTS", 0.146, 0, 0.8);
      } else if (i === 2) {
        label(g, "am", 0.82, -0.29, 0);
        g.font = "bold .82px Arial";
        g.fillText("s", 0.63, 0);
        g.globalCompositeOperation = "destination-out";
        for (let x = 0.36; x < 1; x += 0.035) g.fillRect(x, -0.5, 0.009, 1);
        for (let y = -0.5; y < 0.5; y += 0.035)
          g.fillRect(0.36, y, 0.64, 0.009);
      } else {
        label(g, "BOSCH", 0.17, 0, -0.47);
        label(g, "BMA401", 0.36);
        label(g, "•", 0.22, -0.88, 0.88);
      }
    });
    if (tmp)
      for (const side of [-1, 1])
        for (let j = -1; j <= 1; j++)
          part(
            j * 0.706,
            side * 1.104,
            -0.166,
            0.399,
            0.18,
            0.271,
            silver,
            0.012,
          );
  }
  for (const [color, parts] of batches) {
    const metal = [gold, silver, "#b59043", "#d8c38a"].includes(color);
    root.add(
      new T.Mesh(
        mergeGeometries(parts),
        new T.MeshStandardMaterial({
          color,
          metalness: metal ? 0.38 : 0.06,
          roughness: metal ? 0.32 : 0.65,
        }),
      ),
    );
  }
  return root;
}
const references: T.Group[] = [];
export function Reference({
  index,
  reduced,
  reverse,
}: {
  index: number;
  reduced: boolean;
  reverse: boolean;
}) {
  const group = useRef<T.Group>(null!);
  useFrame(({ camera, clock }, dt) => {
    const m = group.current,
      k = reduced ? 1 : 1 - Math.exp(-7 * dt);
    camera.position.set(0, 0, 5.8);
    const tilt = -[0.69, 0.25, 0.57, 0.48, 0.47, 0.26][index];
    m.rotation.x += (tilt - m.rotation.x) * k;
    m.rotation.y +=
      ((reverse ? Math.PI : 0) +
        (reduced ? 0 : 0.119 * Math.sin(clock.elapsedTime * 1.3)) -
        m.rotation.y) *
      k;
    m.rotation.z = [-0.39, -0.071, 0.355, 0.22, -0.31, -0.09][index];
    m.scale.setScalar(m.scale.x + (1.03 - m.scale.x) * k);
  });
  return (
    <group key={index} ref={group} scale={0.45} rotation={[0.1, -0.8, 0]}>
      <primitive object={(references[index] ??= build(index))} />
    </group>
  );
}
