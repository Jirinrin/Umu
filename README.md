# Umu – WebGL build (umu.jirinrin.com)

Built output of the Unity project on `master`, deployed as a Cloudflare Worker with static assets.
The ~28 MB `webgl_0.1.2.data.unityweb` is split into `public/_parts/` (Cloudflare's per-file limit is 25 MiB)
and reassembled by `worker.js`. To redeploy a new build: replace `public/`, re-split the data file with
`split -b 14000000 -d -a 1 <data.unityweb> public/_parts/data.part` and update `PARTS` in `worker.js` if the count changes.
