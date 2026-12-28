import { APICallError } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Nothing here reaches Gemini or a real database.
const mocks = vi.hoisted(() => ({
  session: null as { user: { id: string; email: string } } | null,
  headers: new Headers(),
  generate: vi.fn(),
  countHit: vi.fn(),
  signUp: vi.fn(),
}));

vi.mock("next/headers", () => ({ headers: async () => mocks.headers }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));
vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: async () => mocks.session, signUpEmail: mocks.signUp } },
}));
vi.mock("@/lib/data/applications", () => ({}));
vi.mock("@/lib/data/demo", () => ({ deleteOldDemoUsers: vi.fn(), seedDemoAccount: vi.fn() }));
vi.mock("@/lib/data/rate-limits", () => ({ countHit: mocks.countHit }));
vi.mock("@ai-sdk/google", () => ({
  google: (modelId: string) => new MockLanguageModelV4({ modelId, doGenerate: () => mocks.generate(modelId) }),
}));

import { autofillFromPosting } from "./autofill";
import { startDemo } from "./demo";
import { cleanImportRows } from "./import";

const posting = "Acme is hiring a Frontend Developer in Berlin. React and TypeScript.";
const sheet = { headers: ["Company"], rows: [{ row: 2, cells: ["Acme"] }] };
const job = { company: "Acme", role: "Dev", location: null, salaryMin: null, salaryMax: null, url: null, notes: null };
const cleanedRow = {
  ...job, row: 2, status: "applied", source: null, appliedAt: null, appliedAtText: null, followUpAt: null, followUpAtText: null,
};

const answer = (value: unknown) => ({
  content: [{ type: "text", text: JSON.stringify(value) }],
  finishReason: { unified: "stop", raw: "stop" },
  usage: {
    inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
    outputTokens: { total: 1, text: 1, reasoning: 0 },
  },
  warnings: [],
});
// retry-after-ms keeps the SDK's backoff short.
const overloaded = () =>
  new APICallError({
    message: "overloaded", url: "https://ai.test", requestBodyValues: {}, statusCode: 503, isRetryable: true,
    responseHeaders: { "retry-after-ms": "1" },
  });

const counts = new Map<string, number>();
const count = async (key: string) => {
  counts.set(key, (counts.get(key) ?? 0) + 1);
  return counts.get(key)!;
};

beforeEach(() => {
  counts.clear();
  vi.unstubAllEnvs();
  vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "test");
  vi.stubEnv("AI_DAILY_LIMIT", undefined);
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.session = { user: { id: "u1", email: "me@example.com" } };
  mocks.headers = new Headers({ "x-forwarded-for": "1.2.3.4" });
  mocks.countHit.mockReset().mockImplementation(count);
  mocks.generate.mockReset().mockImplementation(async () => answer(job));
  mocks.signUp.mockReset().mockResolvedValue({ user: { id: "demo" } });
});

const asDemo = () => (mocks.session = { user: { id: "d1", email: "demo-1@demo.jobtrack.app" } });

describe("per-account AI limits", () => {
  it("lets normal use through", async () => {
    expect(await autofillFromPosting(posting)).toEqual({ data: job });
    mocks.generate.mockImplementation(async () => answer({ rows: [cleanedRow] }));
    expect((await cleanImportRows(sheet)).rows).toHaveLength(1);
    expect(counts.get("aiDaily:app")).toBe(2);
  });

  it("needs a session", async () => {
    mocks.session = null;
    expect((await autofillFromPosting(posting)).error).toMatch(/signed in/);
    expect((await cleanImportRows(sheet)).error).toMatch(/signed in/);
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("gives a demo account 3 autofills", async () => {
    asDemo();
    for (let i = 0; i < 3; i++) expect((await autofillFromPosting(posting)).data).toBeDefined();
    expect((await autofillFromPosting(posting)).error).toMatch(/demo includes 3 autofills/);
    expect(mocks.generate).toHaveBeenCalledTimes(3);
  });

  it("gives a demo account 5 import batches", async () => {
    asDemo();
    mocks.generate.mockImplementation(async () => answer({ rows: [cleanedRow] }));
    for (let i = 0; i < 5; i++) expect((await cleanImportRows(sheet)).rows).toHaveLength(1);
    expect(await cleanImportRows(sheet)).toEqual({ error: expect.stringMatching(/demo/), rateLimited: true });
    expect(mocks.generate).toHaveBeenCalledTimes(5);
  });

  it("keeps the normal limits of 20 autofills and 120 batches", async () => {
    for (let i = 0; i < 20; i++) expect((await autofillFromPosting(posting)).data).toBeDefined();
    expect((await autofillFromPosting(posting)).error).toMatch(/this hour/);
    mocks.generate.mockImplementation(async () => answer({ rows: [cleanedRow] }));
    for (let i = 0; i < 120; i++) expect((await cleanImportRows(sheet)).rows).toHaveLength(1);
    expect((await cleanImportRows(sheet)).rateLimited).toBe(true);
  });
});

describe("daily AI limit for the whole app", () => {
  it("is shared by all accounts", async () => {
    vi.stubEnv("AI_DAILY_LIMIT", "2");
    await autofillFromPosting(posting);
    mocks.session = { user: { id: "u2", email: "other@example.com" } };
    expect((await autofillFromPosting(posting)).data).toBeDefined();
    expect((await autofillFromPosting(posting)).error).toMatch(/tomorrow/);
    expect(await cleanImportRows(sheet)).toEqual({ error: expect.stringMatching(/tomorrow/), rateLimited: true });
    expect(mocks.generate).toHaveBeenCalledTimes(2);
  });

  it.each([[undefined, 200], ["", 200], ["lots", 200], ["-5", 200], ["7", 7], ["0", 0]])(
    "AI_DAILY_LIMIT=%s allows %i requests",
    async (value, max) => {
      vi.stubEnv("AI_DAILY_LIMIT", value);
      if (max > 0) {
        counts.set("aiDaily:app", max - 1);
        expect((await autofillFromPosting(posting)).data).toBeDefined();
      }
      expect((await autofillFromPosting(posting)).error).toMatch(/tomorrow/);
    },
  );

  it("counts retries and the fallback model", async () => {
    mocks.generate.mockRejectedValue(overloaded());
    expect((await autofillFromPosting(posting)).error).toMatch(/Couldn't read/);
    expect(mocks.generate).toHaveBeenCalledTimes(4);
    expect(counts.get("aiDaily:app")).toBe(4);
  });

  it.each([1, 2, 3])("stops in the middle of retries at %i", async (max) => {
    vi.stubEnv("AI_DAILY_LIMIT", String(max));
    mocks.generate.mockRejectedValue(overloaded());
    expect((await autofillFromPosting(posting)).error).toMatch(/tomorrow/);
    expect(mocks.generate).toHaveBeenCalledTimes(max);
  });
});

describe("when the counter is broken", () => {
  it("blocks AI if the account check fails", async () => {
    mocks.countHit.mockRejectedValue(new Error("db down"));
    expect((await autofillFromPosting(posting)).error).toMatch(/unavailable/);
    expect(await cleanImportRows(sheet)).toEqual({ error: expect.stringMatching(/unavailable/), rateLimited: true });
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("blocks AI if only the daily check fails", async () => {
    mocks.countHit.mockImplementation(async (key: string) => {
      if (key === "aiDaily:app") throw new Error("db down");
      return count(key);
    });
    expect((await autofillFromPosting(posting)).error).toMatch(/unavailable/);
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("still starts demos, as before", async () => {
    mocks.countHit.mockRejectedValue(new Error("db down"));
    await expect(startDemo()).rejects.toThrow("redirect:/dashboard");
  });
});

it("allows 3 new demo accounts per IP", async () => {
  for (let i = 0; i < 3; i++) await expect(startDemo()).rejects.toThrow("redirect:/dashboard");
  await expect(startDemo()).rejects.toThrow("redirect:/?demo=limited");
  expect(mocks.signUp).toHaveBeenCalledTimes(3);
  mocks.headers = new Headers({ "x-forwarded-for": "5.6.7.8" });
  await expect(startDemo()).rejects.toThrow("redirect:/dashboard");
});
