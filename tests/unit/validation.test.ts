import { describe, expect, it } from "vitest";
import { changePasswordSchema, profileSchema } from "@/lib/validation/account";
import { analysisIdSchema } from "@/lib/validation/analyses";
import { analyzeSchema, CV_MAX, CV_MIN, JOB_DESCRIPTION_MAX } from "@/lib/validation/analyze";
import { loginSchema, signupSchema } from "@/lib/validation/auth";

const signupForm = { name: "Nimal", email: "nimal@example.com", password: "long enough 1" };
const analyzeForm = {
  jobTitle: "Data Analyst",
  cvText: "a".repeat(CV_MIN),
  jobDescription: "b".repeat(200),
};

// The names of the fields that failed, or [] when everything is fine.
type Schema = { safeParse: (value: unknown) => { error?: { issues: { path: PropertyKey[] }[] } } };
const badFields = (schema: Schema, value: unknown) =>
  schema.safeParse(value).error?.issues.map((issue) => issue.path[0]) ?? [];

describe("signup form", () => {
  it("cleans the name and email, so one person can't get two accounts by accident", () => {
    const form = { ...signupForm, name: "  Nimal ", email: " Nimal@Example.COM " };
    expect(signupSchema.parse(form)).toEqual(signupForm);
  });

  it("never changes the password, not even spaces around it", () => {
    const password = "  spaces count  ";
    expect(signupSchema.parse({ ...signupForm, password }).password).toBe(password);
  });

  it("needs a password of 10 characters", () => {
    expect(badFields(signupSchema, { ...signupForm, password: "a".repeat(9) })).toEqual([
      "password",
    ]);
    expect(badFields(signupSchema, { ...signupForm, password: "a".repeat(10) })).toEqual([]);
  });

  it("limits the password to 72 bytes, not 72 characters", () => {
    // One Sinhala letter is 3 bytes: 24 letters are 72 bytes, 25 letters are 75.
    expect(badFields(signupSchema, { ...signupForm, password: "ක".repeat(24) })).toEqual([]);
    expect(badFields(signupSchema, { ...signupForm, password: "ක".repeat(25) })).toEqual([
      "password",
    ]);
  });

  it.each(["", "nimal", "nimal@", "@example.com", "a b@example.com", `${"a".repeat(250)}@x.lk`])(
    "rejects %j as an email",
    (email) => {
      expect(badFields(signupSchema, { ...signupForm, email })).toContain("email");
    },
  );

  it.each([
    ["empty", "   "],
    ["over 80 characters", "a".repeat(81)],
    ["with a hidden character", "Nimal\u0000"],
  ])("rejects a name that is %s", (_reason, name) => {
    expect(badFields(signupSchema, { ...signupForm, name })).toEqual(["name"]);
  });

  it("names every missing field at once", () => {
    expect(badFields(signupSchema, {})).toEqual(["name", "email", "password"]);
  });
});

describe("login form", () => {
  it("doesn't give away the password rules", () => {
    const form = { email: "nimal@example.com", password: "short" };
    expect(badFields(loginSchema, form)).toEqual([]);
  });
});

describe("account forms", () => {
  it("only accepts an avatar from our own list", () => {
    expect(badFields(profileSchema, { avatar: "🦊" })).toEqual([]);
    expect(badFields(profileSchema, { avatar: "https://example.com/me.png" })).toEqual(["avatar"]);
  });

  it("rejects a profile change with nothing in it", () => {
    expect(profileSchema.safeParse({}).success).toBe(false);
  });

  it("needs a new password that is different from the current one", () => {
    const form = { currentPassword: "long enough 1", newPassword: "long enough 1" };
    expect(badFields(changePasswordSchema, form)).toEqual(["newPassword"]);
    expect(badFields(changePasswordSchema, { ...form, newPassword: "long enough 2" })).toEqual([]);
  });
});

describe("analyze form", () => {
  it.each([undefined, null, "", "   "])("saves a job title of %j as null", (jobTitle) => {
    expect(analyzeSchema.parse({ ...analyzeForm, jobTitle }).jobTitle).toBeNull();
  });

  it("keeps the CV between 100 and 15,000 characters", () => {
    const withCv = (length: number) => ({ ...analyzeForm, cvText: "a".repeat(length) });
    expect(badFields(analyzeSchema, withCv(CV_MIN - 1))).toEqual(["cvText"]);
    expect(badFields(analyzeSchema, withCv(CV_MIN))).toEqual([]);
    expect(badFields(analyzeSchema, withCv(CV_MAX))).toEqual([]);
    expect(badFields(analyzeSchema, withCv(CV_MAX + 1))).toEqual(["cvText"]);
  });

  it("doesn't count spaces around the text, so 100 spaces aren't a CV", () => {
    expect(badFields(analyzeSchema, { ...analyzeForm, cvText: " ".repeat(500) })).toEqual([
      "cvText",
    ]);
  });

  it("limits the job description to 8,000 characters", () => {
    const jobDescription = "b".repeat(JOB_DESCRIPTION_MAX + 1);
    expect(badFields(analyzeSchema, { ...analyzeForm, jobDescription })).toEqual([
      "jobDescription",
    ]);
  });
});

describe("ids from the address bar", () => {
  it("accepts a uuid and nothing else", () => {
    expect(analysisIdSchema.safeParse("3f2b8c1e-5a7d-4e90-9b1c-6d2f8a4e7c10").success).toBe(true);
    for (const id of ["", "1", "abc", "' OR 1=1 --", "3f2b8c1e-5a7d-4e90-9b1c"]) {
      expect(analysisIdSchema.safeParse(id).success).toBe(false);
    }
  });
});
