// Umu WebGL build, served as static assets.
// Cloudflare caps a single static asset at 25 MiB, and the Unity data file is ~28 MB,
// so it is stored as chunks in /_parts/ and stitched back together here on request.
const DATA_PATH = "/Build/webgl_0.1.2.data.unityweb";
// [path, byte size] — update if the build changes.
const PARTS = [
  ["/_parts/data.part0", 14000000],
  ["/_parts/data.part1", 14000000],
  ["/_parts/data.part2", 196015],
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== DATA_PATH) {
      return env.ASSETS.fetch(request);
    }

    const responses = await Promise.all(
      PARTS.map(([p]) => env.ASSETS.fetch(new Request(new URL(p, url), { method: "GET" })))
    );
    if (responses.some((r) => !r.ok)) {
      return new Response("Missing data chunk", { status: 500 });
    }
    const length = PARTS.reduce((n, [, size]) => n + size, 0);

    const { readable, writable } = new FixedLengthStream(length);
    (async () => {
      for (const r of responses) await r.body.pipeTo(writable, { preventClose: true });
      await writable.close();
    })();

    return new Response(request.method === "HEAD" ? null : readable, {
      headers: {
        "content-type": "application/octet-stream",
        "content-length": String(length),
        "cache-control": "public, max-age=3600",
      },
    });
  },
};
