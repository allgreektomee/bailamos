import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import manifest from "../app/manifest.js";

test("PWA manifest has installable scope and correctly sized icons", async () => {
  const info = manifest();
  assert.equal(info.id, "/");
  assert.equal(info.start_url, "/");
  assert.equal(info.scope, "/");
  assert.equal(info.display, "standalone");
  assert.ok(info.icons.some((icon) => icon.purpose === "maskable"));
  for (const icon of info.icons) {
    const data = await readFile(new URL("../public" + icon.src, import.meta.url));
    const [width, height] = icon.sizes.split("x").map(Number);
    assert.equal(data.readUInt32BE(16), width);
    assert.equal(data.readUInt32BE(20), height);
  }
});

test("service worker preserves live application/API requests; offline fallback only for public navigations", async () => {
  const events = {};
  let fallbackReads = 0;
  const fallback = { name: "static offline notice" };
  const self = { location: { origin: "https://btstango.com" }, addEventListener(name, callback) { events[name] = callback; } };
  vm.runInNewContext(await readFile(new URL("../public/sw.js", import.meta.url), "utf8"), {
    self, URL, fetch: async () => { throw new Error("offline"); },
    caches: { match: async (path) => { assert.equal(path, "/pwa/offline.html"); fallbackReads++; return fallback; } },
    Response,
  });
  const invoke = (url, method = "GET", mode = "navigate") => {
    let response;
    events.fetch({
      request: { url, method, mode },
      respondWith(promise) { response = promise; },
    });
    return response;
  };
  for (const route of ["/apply", "/apply?course=beginner", "/admin", "/api/private-booked", "/classes/private"]) {
    assert.equal(invoke("https://btstango.com"+route), undefined);
  }
  assert.equal(invoke("https://btstango.com/api/apply", "POST"), undefined);
  assert.equal(invoke("https://btstango.com/classes/practica", "GET", "cors"), undefined);
  assert.equal(invoke("https://example.com/"), undefined);
  assert.equal(fallbackReads, 0);
  assert.equal(await invoke("https://btstango.com/"), fallback);
  assert.equal(fallbackReads, 1);
});
