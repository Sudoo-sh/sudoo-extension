/** Tests of the store: a panel and its credentials are saved together, and credentials belong to one address. */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { clientFor } from "../src/lib/data";
import {
  enablePassphrase,
  getCredentials,
  getPanels,
  lockNow,
  type PanelConfig,
  savePanel,
  unlock,
} from "../src/lib/store";

/** A storage area kept in memory. */
class Area {
  /** What is stored. */
  items: Record<string, unknown> = {};
  /** Read one value, or all with null. */
  get = async (key: string | null) =>
    structuredClone(key === null ? this.items : key in this.items ? { [key]: this.items[key] } : {});
  /** Store values. */
  set = async (items: Record<string, unknown>) => void Object.assign(this.items, structuredClone(items));
  /** Remove values. */
  remove = async (keys: string | string[]) => {
    for (const key of [keys].flat()) delete this.items[key];
  };
}

/** A saved panel at an address. */
const at = (origin: string): PanelConfig => ({ id: "p1", label: "Panel", origin, addedAt: 1 });
/** The address before the change. */
const before = at("https://old.example.com");
/** The address after the change. */
const after = at("https://new.example.com");
/** The credentials before the change. */
const first = { token: "sudoo_first", secret: "a" };
/** The credentials after the change. */
const second = { token: "sudoo_second", secret: "b" };

/** The areas of the test. */
let areas: { local: Area; session: Area };

beforeEach(() => {
  areas = { local: new Area(), session: new Area() };
  vi.stubGlobal("chrome", { storage: areas });
});

describe("saving a panel with its credentials", () => {
  it("adds a panel, then changes its address and token together", async () => {
    await savePanel(before, first);
    expect(await getCredentials(before)).toEqual(first);
    await savePanel(after, second);
    expect(await getPanels()).toEqual([after]);
    expect(await getCredentials(after)).toEqual(second);
  });

  it("changes nothing while the vault is locked", async () => {
    await savePanel(before, first);
    await enablePassphrase("a long enough phrase");
    await lockNow();
    await expect(savePanel(after, second)).rejects.toThrow("locked");
    expect(await getPanels()).toEqual([before]);
    expect(await clientFor(before)).toBeNull();
    expect(JSON.stringify(areas.session.items)).not.toContain("sudoo_second");
    expect(await unlock("a long enough phrase")).toBe(true);
    expect(await getCredentials(before)).toEqual(first);
  });

  it("seals the new token with its address", async () => {
    await savePanel(before, first);
    await enablePassphrase("a long enough phrase");
    await savePanel(after, second);
    await lockNow();
    expect(await unlock("a long enough phrase")).toBe(true);
    expect(await getCredentials(after)).toEqual(second);
    expect(await getCredentials(before)).toBeNull();
  });

  it("never pairs a token with another address when the panel cannot be stored", async () => {
    await savePanel(before, first);
    areas.local.set = async () => {
      throw new Error("full");
    };
    await expect(savePanel(after, second)).rejects.toThrow("full");
    expect(await getPanels()).toEqual([before]);
    expect(await clientFor(before)).toBeNull();
  });

  it("uses the credentials that earlier versions saved without an address", async () => {
    areas.session.items = { secrets: { p1: first } };
    expect(await getCredentials(before)).toEqual(first);
  });
});
