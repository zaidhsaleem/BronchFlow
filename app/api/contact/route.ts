import { mkdir, writeFile } from "node:fs/promises";
export async function POST(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return new Response(null, { status: 415 });
  const limit = 32768;
  if (Number(request.headers.get("content-length")) > limit)
    return new Response(null, { status: 413 });
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  let data;
  try {
    const buffer = new Uint8Array(limit);
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.length > limit) {
        await reader.cancel();
        return new Response(null, { status: 413 });
      }
      buffer.set(value, length);
      length += value.length;
    }
    data = JSON.parse(new TextDecoder().decode(buffer.subarray(0, length)));
  } catch {
    return new Response(null, { status: 400 });
  }
  if (data && typeof data === "object" && data.phone === undefined)
    data.phone = "";

  const fields = ["name", "email", "phone", "message"] as const;
  if (
    !data ||
    fields.some(
      (k) =>
        typeof data[k] !== "string" ||
        data[k].length > (k === "message" ? 4000 : 160) ||
        (k !== "phone" && !data[k].trim()),
    ) ||
    !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(data.email)
  )
    return new Response(null, { status: 400 });
  try {
    const dir = process.env.CONTACT_DIR || ".inbox";
    await mkdir(dir, { recursive: true, mode: 0o700 });
    await writeFile(
      dir + "/" + crypto.randomUUID() + ".json",
      JSON.stringify({
        received: new Date(),
        ...Object.fromEntries(fields.map((k) => [k, data[k].trim()])),
      }),
      { mode: 0o600 },
    );
    return new Response(null, { status: 201 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
