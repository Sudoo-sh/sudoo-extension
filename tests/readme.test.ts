/** Tests that README.md agrees with the manifest, the words of the screens and the package scripts. */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { dictionaries } from "../src/lib/i18n";

/** The text of README.md. */
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
/** The built manifest, before the build adds the version and Firefox settings. */
const manifest = JSON.parse(readFileSync(new URL("../static/manifest.json", import.meta.url), "utf8")) as {
  permissions: string[];
  optional_permissions: string[];
  optional_host_permissions: string[];
  minimum_chrome_version: string;
};
/** The package file. */
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
  scripts: Record<string, string>;
};

/** Collects every string in a nested dictionary. */
function words(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (value && typeof value === "object") for (const item of Object.values(value)) words(item, out);
  return out;
}

describe("README.md", () => {
  it("names every permission of the manifest", () => {
    for (const name of [...manifest.permissions, ...manifest.optional_permissions]) {
      expect(readme, `permission ${name}`).toContain(`\`${name}\``);
    }
  });

  it("names every optional host permission", () => {
    for (const host of manifest.optional_host_permissions) {
      const shown = host.replace(/\/\*$/, "");
      expect(readme, `host ${host}`).toContain(shown);
    }
  });

  it("gives the Chrome version the manifest asks for", () => {
    expect(readme).toContain(`version ${manifest.minimum_chrome_version} or later`);
  });

  it("names every npm script a developer runs", () => {
    for (const name of ["build", "lint", "test", "check", "mock", "preview", "format"]) {
      expect(pkg.scripts[name], `script ${name}`).toBeDefined();
      expect(readme, `script ${name}`).toContain(name === "test" ? "npm test" : `npm run ${name}`);
    }
  });

  it("uses only button and setting names that the screens show", () => {
    const shown = new Set(words(dictionaries.en));
    const labels = [...readme.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]);
    const fromTheUi = [
      "Open in panel",
      "Restart",
      "Odoo log",
      "Get latest code",
      "Create development instance",
      "Open Odoo",
      "Show on GitHub",
      "Notify me",
      "Where tokens are kept",
      "Remember with a passphrase",
      "Lock now",
      "Connect a panel",
    ];
    for (const label of fromTheUi) {
      expect(labels, `README bold labels`).toContain(label);
      expect(
        [...shown].some((text) => text.includes(label)),
        `screen text ${label}`,
      ).toBe(true);
    }
  });
});
