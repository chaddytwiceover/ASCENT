import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";

/** Writes sw.js with the exact files of this build, so the game runs offline. */
function offline(): Plugin {
  return {
    name: "offline",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      const digest = createHash("sha256");
      const files = Object.keys(bundle)
        .filter((name) => !/\.(woff|map)$/.test(name))
        .sort();
      for (const name of files) {
        const item = bundle[name];
        digest.update(item.type === "chunk" ? item.code : item.source);
      }
      const extra = readdirSync("public");
      for (const name of extra) digest.update(readFileSync("public/" + name));
      const list = ["index.html", ...files, ...extra]
        .filter((name, i, all) => all.indexOf(name) === i)
        .map((name) => (name === "index.html" ? "/" : "/" + name));
      this.emitFile({
        type: "asset",
        fileName: "sw.js",
        source: readFileSync("src/sw.js", "utf8")
          .replace("__VERSION__", digest.digest("hex").slice(0, 12))
          .replace("[/* files */]", JSON.stringify(list)),
      });
    },
  };
}
export default defineConfig({ plugins: [offline()] });
