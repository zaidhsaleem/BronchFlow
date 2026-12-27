import { readdirSync } from "node:fs";

const portraits = readdirSync("public/about").filter((name) =>
  /^(zaidh|abinayaa|lasidara|dury|thivya)\.(png|jpe?g|webp)$/i.test(name),
);
export default {
  devIndicators: false,
  env: { NEXT_PUBLIC_PORTRAITS: JSON.stringify(portraits) },
};
