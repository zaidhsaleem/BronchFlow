import * as T from "three";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
export const models = [
  "TMP117",
  "ADPD4100",
  "AS7058",
  "BMA401",
  "IM69D130",
  "SHT45",
];
function texture(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D) => void,
) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
const pcb = texture(1400, 800, (g) => {
  g.fillStyle = "#06473e";
  g.fillRect(0, 0, 1400, 800);
  for (let i = 0; i < 6; i++) {
    const x = 700 + ((i % 3) - 1) * 410,
      y = i < 3 ? 225 : 575;
    g.strokeStyle = "#c1e2ca";
    g.lineWidth = 2;
    g.strokeRect(x - 157, y - 145, 314, 290);
    g.font = "22px monospace";
    g.fillStyle = "#cceadb";
    g.fillText("U0" + (i + 1), x - 154, y - 151);
    for (let n = 0; n < 18; n++) {
      const px = x + (n - 9) * 14,
        dir = i < 3 ? -1 : 1;
      g.beginPath();
      g.moveTo(px, y);
      g.lineTo(px, y + dir * 155);
      g.lineTo(px + dir * 44, y + dir * 199);
      g.lineTo(px + dir * 170, y + dir * 199);
      g.strokeStyle = "#277665";
      g.lineWidth = 5;
      g.stroke();
      g.fillStyle = "#b79551";
      g.beginPath();
      g.arc(px + dir * 44, y + dir * 199, 4, 0, 7);
      g.fill();
    }
    for (let n = 0; n < 6; n++) {
      g.fillStyle = "#c1ab75";
      g.fillRect(x + 171, y - 125 + n * 47, 37, 19);
      g.fillStyle = "#12292a";
      g.fillRect(x + 177, y - 125 + n * 47, 24, 19);
    }
  }
});
const marks = models.map((name, i) =>
  texture(512, 380, (g) => {
    const finish = g.createLinearGradient(0, 0, 500, 370);
    finish.addColorStop(0, i === 4 ? "#d8dce0" : "#41464b");
    finish.addColorStop(1, i === 4 ? "#848991" : "#101319");
    g.fillStyle = finish;
    g.fillRect(0, 0, 512, 380);
    for (let n = 0; n < 45000; n++) {
      g.fillStyle = n % 2 ? "#ffffff10" : "#00000010";
      g.fillRect(Math.random() * 512, Math.random() * 380, 2, 2);
    }
    g.fillStyle = i === 4 ? "#282d31" : "#ccceca";
    g.textAlign = "center";
    g.font = "bold 68px monospace";
    g.fillText(name, 256, 202);
    g.font = "29px monospace";
    g.fillText(
      ["TI", "ANALOG DEVICES", "ams", "BOSCH", "Infineon", "Sensirion"][i],
      256,
      102,
    );
    g.beginPath();
    g.arc(44, 42, 14, 0, 7);
    g.fill();
    for (let a = 0; a < 13; a++)
      for (let b = 0; b < 13; b++)
        if ((a * b + a + b * i) % 7 < 3)
          g.fillRect(50 + a * 6, 256 + b * 6, 5, 5);
  }),
);
export function Board() {
  return (
    <mesh position-z={0.085}>
      <planeGeometry args={[2.68, 1.53]} />
      <meshStandardMaterial map={pcb} roughness={0.42} />
    </mesh>
  );
}
export function Chip({
  index: i,
  active,
  reduced,
}: {
  index: number;
  active: boolean;
  reduced: boolean;
}) {
  const group = useRef<T.Group>(null!);
  useFrame((_, dt) => {
    const a = group.current.position;
    a.z += ((active ? 0.33 : 0) - a.z) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
  });
  return (
    <group ref={group}>
      <mesh position-z={0.046}>
        <boxGeometry args={[0.53, 0.39, 0.12]} />
        <meshStandardMaterial
          color={i === 4 ? "#bcbaba" : "#22262c"}
          roughness={0.44}
          metalness={0.44}
        />
      </mesh>
      <mesh position-z={0.108}>
        <planeGeometry args={[0.526, 0.388]} />
        <meshStandardMaterial
          map={marks[i]}
          metalness={0.18}
          roughness={0.58}
        />
      </mesh>
      {[4, 5].includes(i) && (
        <mesh position={[0.12, -0.107, 0.11]}>
          <ringGeometry args={[0.034, 0.046, 32]} />
          <meshBasicMaterial color="#bdab85" />
        </mesh>
      )}
      {[4, 5].includes(i) && (
        <mesh position={[0.12, -0.107, 0.111]}>
          <circleGeometry args={[0.034, 32]} />
          <meshBasicMaterial color="#080e10" />
        </mesh>
      )}
      {active && (
        <mesh position-z={-0.022}>
          <boxGeometry args={[0.565, 0.422, 0.01]} />
          <meshBasicMaterial color="#27eaca" />
        </mesh>
      )}
    </group>
  );
}
