import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { DELETE as deleteAnalysis } from "@/app/api/analyses/[id]/route";
import { DELETE as stopSharing, POST as share } from "@/app/api/analyses/[id]/share/route";
import { db } from "@/lib/db/client";
import { shareLinks } from "@/lib/db/schema";
import { getAnalysis, listAnalyses } from "@/lib/services/analysis";
import { getShareUrl, resolveShareToken } from "@/lib/services/share";
import { Browser } from "./browser";
import { createAnalysis, signUpUser } from "./users";

// "http://localhost:3000/r/{token}" → the report behind it, or null (the page shows a 404).
const openLink = (url: string) => resolveShareToken(url.split("/r/")[1]!);

async function createLink(browser: Browser, id: string): Promise<string> {
  const response = await browser.send(share, { id });
  expect(response.status).toBe(201);
  return ((await response.json()) as { url: string }).url;
}

// Two users. The first one owns an analysis with an active share link.
async function ownerAndStranger() {
  const [owner, stranger] = await Promise.all([signUpUser(), signUpUser()]);
  const analysisId = await createAnalysis(owner.browser);
  const url = await createLink(owner.browser, analysisId);
  return { owner, stranger, analysisId, url };
}

describe("history", () => {
  it("lists the newest analysis first and deletes one", async () => {
    const { id, browser } = await signUpUser();
    const first = await createAnalysis(browser);
    const second = await createAnalysis(browser);
    expect((await listAnalyses(id)).map((item) => item.id)).toEqual([second, first]);

    const response = await browser.send(deleteAnalysis, { method: "DELETE", id: first });
    expect(response.status).toBe(204);
    expect((await listAnalyses(id)).map((item) => item.id)).toEqual([second]);
  });

  it.each([
    ["a missing analysis", randomUUID()],
    ["a made-up id", "' OR 1=1 --"],
  ])("answers 404 for %s", async (_name, id) => {
    const { browser } = await signUpUser();
    expect((await browser.send(deleteAnalysis, { method: "DELETE", id })).status).toBe(404);
    expect((await browser.send(share, { id })).status).toBe(404);
    expect((await browser.send(stopSharing, { method: "DELETE", id })).status).toBe(404);
  });
});

describe("another user's analysis", () => {
  it("can't be read, deleted, shared or unshared", async () => {
    const { owner, stranger, analysisId, url } = await ownerAndStranger();
    const { browser } = stranger;

    expect(await getAnalysis(stranger.id, analysisId)).toBeNull();
    expect(await getShareUrl(stranger.id, analysisId)).toBeNull();
    expect((await browser.send(share, { id: analysisId })).status).toBe(404);
    const remove = { method: "DELETE", id: analysisId };
    expect((await browser.send(stopSharing, remove)).status).toBe(404);
    expect((await browser.send(deleteAnalysis, remove)).status).toBe(404);

    // Nothing changed for the owner.
    expect(await getAnalysis(owner.id, analysisId)).not.toBeNull();
    expect(await openLink(url)).not.toBeNull();
  });

  it("can't be shared when it has no link yet", async () => {
    const [owner, stranger] = await Promise.all([signUpUser(), signUpUser()]);
    const id = await createAnalysis(owner.browser);
    expect((await stranger.browser.send(share, { id })).status).toBe(404);
    expect(await db.$count(shareLinks, eq(shareLinks.analysisId, id))).toBe(0);
  });

  it("gives the same answer as an analysis that doesn't exist", async () => {
    const { stranger, analysisId } = await ownerAndStranger();
    const answers = await Promise.all(
      [analysisId, randomUUID()].map(async (id) =>
        (await stranger.browser.send(deleteAnalysis, { method: "DELETE", id })).text(),
      ),
    );
    expect(answers[0]).toBe(answers[1]);
  });
});

describe("share links", () => {
  it("shows the report, but nothing about its owner", async () => {
    const { url } = await ownerAndStranger();
    const report = await openLink(url);
    expect(Object.keys(report!).sort()).toEqual([
      "jobTitle",
      "matchedSkills",
      "missingSkills",
      "score",
      "tips",
    ]);
  });

  it("gives one link, however often or fast the button is clicked", async () => {
    const { browser } = await signUpUser();
    const id = await createAnalysis(browser);
    const urls = await Promise.all(Array.from({ length: 5 }, () => createLink(browser, id)));
    expect(new Set(urls).size).toBe(1);
    expect(await createLink(browser, id)).toBe(urls[0]);
  });

  it("stops working when revoked, and stays dead after sharing again", async () => {
    const { owner, analysisId, url } = await ownerAndStranger();
    const revoke = () => owner.browser.send(stopSharing, { method: "DELETE", id: analysisId });
    expect((await revoke()).status).toBe(204);
    expect((await revoke()).status).toBe(204); // Clicking twice is fine.
    expect(await openLink(url)).toBeNull();

    const newUrl = await createLink(owner.browser, analysisId);
    expect(newUrl).not.toBe(url);
    expect(await openLink(newUrl)).not.toBeNull();
    expect(await openLink(url)).toBeNull();
  });

  it("disappears together with the analysis", async () => {
    const { owner, analysisId, url } = await ownerAndStranger();
    await owner.browser.send(deleteAnalysis, { method: "DELETE", id: analysisId });
    expect(await openLink(url)).toBeNull();
    expect(await db.$count(shareLinks, eq(shareLinks.analysisId, analysisId))).toBe(0);
  });
});

describe("requests without permission", () => {
  it.each([
    ["delete", deleteAnalysis, "DELETE"],
    ["share", share, "POST"],
    ["stop sharing", stopSharing, "DELETE"],
  ])("%s needs a login and our own website", async (_name, route, method) => {
    const { owner, analysisId, url } = await ownerAndStranger();
    const loggedOut = await new Browser().send(route, { method, id: analysisId });
    expect(loggedOut.status).toBe(401);
    const evil = { method, id: analysisId, origin: "https://evil.example" };
    expect((await owner.browser.send(route, evil)).status).toBe(403);
    expect(await openLink(url)).not.toBeNull();
  });
});
