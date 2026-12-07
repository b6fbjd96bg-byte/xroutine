import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const readJson = (file: string) => JSON.parse(readFileSync(resolve(root, file), "utf8"));

describe("Cloudflare deployment", () => {
  it("keeps package downloads independent of the editor's internal registry", () => {
    for (const lock of ["bun.lock", "package-lock.json"]) {
      const content = readFileSync(resolve(root, lock), "utf8");
      expect(content).not.toContain("npm.pkg.dev");
    }
    expect(existsSync(resolve(root, "bun.lockb"))).toBe(false);
  });

  it("keeps npm's dependency lock synchronized with the manifest", () => {
    const manifest = readJson("package.json");
    const lock = readJson("package-lock.json");
    for (const section of ["dependencies", "devDependencies"]) {
      expect(lock.packages[""][section]).toEqual(manifest[section]);
      for (const name of Object.keys(manifest[section])) {
        expect(lock.packages[`node_modules/${name}`]?.version).toBeTruthy();
      }
    }
  });

  it("uses a Node release supported by the installed Vite", () => {
    const version = readFileSync(resolve(root, ".node-version"), "utf8").trim();
    const [major, minor] = version.split(".").map(Number);
    expect(major > 22 || (major === 22 && minor >= 12)).toBe(true);
  });

  it("deploys static assets with fallback for direct application links", () => {
    const config = readJson("wrangler.json");
    expect(config.name).toBe("xroutine");
    expect(config.build.command).toBe("npm run build");
    expect(config.assets.directory).toBe("./dist");
    expect(config.assets.not_found_handling).toBe("single-page-application");
    expect(config.main).toBeUndefined();
    // A top-level 404 file disables the automatic Pages SPA fallback.
    expect(existsSync(resolve(root, "public/404.html"))).toBe(false);
  });
});