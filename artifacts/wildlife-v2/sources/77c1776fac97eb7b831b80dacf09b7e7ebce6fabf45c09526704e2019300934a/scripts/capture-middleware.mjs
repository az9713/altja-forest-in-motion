import fs from "node:fs/promises";
import path from "node:path";
import {
  reserveCapture,
  markCapture,
  loadRun,
  sourceSnapshot,
} from "./lib/wildlife-v2-store.mjs";

// Development only. Same-origin JSON plus a custom header rejects cross-site
// requests. The browser cannot select arbitrary filesystem paths.
export function captureMiddleware(root) {
  const base = path.resolve(root, "artifacts/qa/wildlife-capture");
  return async (req, res, next) => {
    if (req.url?.split("?")[0] !== "/__altja_capture") return next();
    try {
      if (
        req.method !== "POST" ||
        req.headers.origin !== `http://${req.headers.host}` ||
        req.headers["x-altja-capture"] !== "1" ||
        !req.headers["content-type"]?.startsWith("application/json")
      )
        throw Error("Same-origin capture POST required");
      let raw = "",
        size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 20 * 1024 * 1024) throw Error("Capture request too large");
        raw += chunk.toString();
      }
      const data = JSON.parse(raw);
      let reply = { saved: true };
      if (!/^[a-z0-9-]{1,48}$/.test(data.run))
        throw Error("Invalid capture run");
      const dir = path.resolve(base, data.run);
      if (!dir.startsWith(base + path.sep)) throw Error("Invalid capture path");
      await fs.mkdir(dir, { recursive: true });
      if (data.kind !== "begin") {
        const page = new URL(req.headers.referer || "http://localhost");
        const { ledger } = await loadRun(root);
        const reserved = ledger.captures.find((c) => c.id === data.run);
        if (page.searchParams.get("wildlife") === "v2" || reserved) {
          if (!reserved || reserved.state !== "rendering")
            throw Error("Active V2 reservation required for every write");
          if (
            data.kind !== "failed" &&
            (await sourceSnapshot(root)).sourceHash !== reserved.sourceHash
          )
            throw Error("Source changed during capture");
          if (data.kind === "frame" && data.index >= reserved.duration * 24)
            throw Error("Frame exceeds reservation");
          if (data.kind === "manifest") {
            const m = data.manifest;
            if (
              m?.run !== reserved.id ||
              m.state !== "complete" ||
              m.frames !== reserved.duration * 24 ||
              m.fps !== 24 ||
              m.duration !== reserved.duration ||
              m.protocol?.sourceHash !== reserved.sourceHash ||
              m.protocol?.conceptId !== reserved.conceptId ||
              m.protocol?.methodId !== reserved.methodId
            )
              throw Error("Manifest differs from reservation");
          }
        } else {
          const m = JSON.parse(
            await fs.readFile(path.join(dir, "manifest.json"), "utf8"),
          );
          if (m.state !== "capturing") throw Error("Active capture required");
        }
      }
      if (data.kind === "begin") {
        const { ledger } = await loadRun(root);
        if (ledger.captures.some((c) => c.id === data.run))
          throw Error("Capture run already exists");
        try {
          await fs.access(path.join(dir, "manifest.json"));
          throw Error("Capture manifest already exists");
        } catch (e) {
          if (e.code !== "ENOENT") throw e;
        }
        const page = new URL(req.headers.referer || "http://localhost");
        if (
          page.searchParams.get("wildlife") === "v2" &&
          data.protocol?.version !== 2
        )
          throw Error("V2 page requires a protocol reservation");
        if (data.protocol?.version === 2) {
          const reserved = await reserveCapture(root, {
            ...data.protocol,
            id: data.run,
          });
          reply.sourceHash = reserved.sourceHash;
        }
        await fs.writeFile(
          path.join(dir, "manifest.json"),
          JSON.stringify({
            state: "capturing",
            run: data.run,
            film: data.film,
            started: new Date().toISOString(),
          }),
          { flag: "wx" },
        );
      } else if (data.kind === "frame") {
        if (
          !Number.isInteger(data.index) ||
          data.index < 0 ||
          data.index >= 2000
        )
          throw Error("Invalid frame index");
        const bytes = Buffer.from(data.bytes, "base64");
        if (bytes[0] !== 255 || bytes[1] !== 216) throw Error("JPEG required");
        await fs.writeFile(
          path.join(dir, `frame-${String(data.index).padStart(6, "0")}.jpg`),
          bytes,
        );
        await fs.writeFile(
          path.join(dir, "progress.json"),
          JSON.stringify({
            run: data.run,
            saved: data.index + 1,
            updated: new Date().toISOString(),
          }),
        );
      } else if (data.kind === "audio") {
        await fs.writeFile(
          path.join(dir, "ambience.wav"),
          Buffer.from(data.bytes, "base64"),
        );
      } else if (data.kind === "manifest") {
        if (data.manifest.protocol?.version === 2)
          await markCapture(root, data.run, "captured");
        await fs.writeFile(
          path.join(dir, "manifest.json"),
          JSON.stringify(data.manifest, null, 2),
        );
      } else if (data.kind === "failed" && data.protocol?.version === 2) {
        await markCapture(root, data.run, "failed", data.error);
      } else throw Error("Invalid capture kind");
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(reply));
    } catch (error) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: error.message }));
    }
  };
}
