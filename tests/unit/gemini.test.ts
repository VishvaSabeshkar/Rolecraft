import { ApiError } from "@google/genai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { analyzeWithGemini } from "@/lib/ai/gemini";

// A fake Gemini: no network and no quota. Everything else in the package stays real.
const generateContent = vi.hoisted(() => vi.fn());
vi.mock("@google/genai", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    models = { generateContent };
  },
}));

const input = { jobTitle: null, cvText: "My private CV text", jobDescription: "A job" };
const goodAnswer = {
  text: JSON.stringify({
    score: 72,
    matchedSkills: ["SQL"],
    missingSkills: ["Docker"],
    tips: ["One.", "Two.", "Three."],
  }),
};
const badAnswer = { text: "My private CV text is not JSON" };
const unavailable = { code: "AI_UNAVAILABLE", status: 503 };

let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  generateContent.mockReset();
  log = vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("calling Gemini", () => {
  it("returns a good answer after one call", async () => {
    generateContent.mockResolvedValue(goodAnswer);
    const { result, model } = await analyzeWithGemini(input);
    expect(result.score).toBe(72);
    expect(model).toBe(process.env.GEMINI_MODEL);
    expect(generateContent).toHaveBeenCalledOnce();
  });

  it("asks for JSON and keeps the CV out of the system instruction", async () => {
    generateContent.mockResolvedValue(goodAnswer);
    await analyzeWithGemini(input);
    const { contents, config } = generateContent.mock.lastCall![0];
    expect(contents).toContain(input.cvText);
    expect(config.systemInstruction).not.toContain(input.cvText);
    expect(config.responseMimeType).toBe("application/json");
    expect(config.abortSignal).toBeInstanceOf(AbortSignal);
  });

  it("tries once more after a bad answer", async () => {
    generateContent.mockResolvedValueOnce(badAnswer).mockResolvedValueOnce(goodAnswer);
    expect((await analyzeWithGemini(input)).result.score).toBe(72);
    expect(generateContent).toHaveBeenCalledTimes(2);
  });

  it("gives up after two bad answers", async () => {
    generateContent.mockResolvedValue(badAnswer);
    await expect(analyzeWithGemini(input)).rejects.toMatchObject(unavailable);
    expect(generateContent).toHaveBeenCalledTimes(2);
  });

  it("doesn't start a second try when there is little time left", async () => {
    vi.useFakeTimers();
    generateContent.mockImplementation(async () => {
      vi.setSystemTime(Date.now() + 36_000);
      return badAnswer;
    });
    await expect(analyzeWithGemini(input)).rejects.toMatchObject(unavailable);
    expect(generateContent).toHaveBeenCalledOnce();
  });

  it.each([429, 500, 503])("never retries when Google answers with error %i", async (status) => {
    generateContent.mockRejectedValue(new ApiError({ status, message: "My private CV text" }));
    await expect(analyzeWithGemini(input)).rejects.toMatchObject(unavailable);
    expect(generateContent).toHaveBeenCalledOnce();
    expect(log).toHaveBeenCalledWith(expect.objectContaining({ reason: `api_${status}` }));
  });

  it("never writes the CV to the logs", async () => {
    generateContent.mockResolvedValueOnce(badAnswer);
    generateContent.mockRejectedValueOnce(new Error("My private CV text"));
    await expect(analyzeWithGemini(input)).rejects.toMatchObject(unavailable);
    expect(log).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(log.mock.calls)).not.toContain("private CV");
  });
});
