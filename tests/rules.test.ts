import { describe, expect, it } from "vitest";
import ts from "typescript";
import { runRules } from "../src/core/rules.js";

function analyze(code: string) {
  const source = ts.createSourceFile("sample.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  return runRules(source);
}

describe("initial JSX rules", () => {
  it("reports an image without alt text", () => {
    expect(analyze('<img src="/photo.png" />').map((item) => item.ruleId)).toContain("IG001");
  });

  it("does not report an image with alt text", () => {
    expect(analyze('<img src="/photo.png" alt="Landscape" />')).toHaveLength(0);
  });

  it("reports an input without an obvious label", () => {
    expect(analyze('<input type="email" />').map((item) => item.ruleId)).toContain("IG002");
  });

  it("does not report an input with aria-label", () => {
    expect(analyze('<input aria-label="Email" />')).toHaveLength(0);
  });

  it("reports an icon-only button without a name", () => {
    expect(analyze("<button><Icon /></button>").map((item) => item.ruleId)).toContain("IG003");
  });

  it("does not report a button with text", () => {
    expect(analyze("<button>Save</button>")).toHaveLength(0);
  });

  it("reports an empty link", () => {
    expect(analyze('<a href="/docs"></a>').map((item) => item.ruleId)).toContain("IG004");
  });

  it("reports positive tabIndex", () => {
    expect(analyze('<div tabIndex="2" />').map((item) => item.ruleId)).toContain("IG005");
  });

  it("reports autoFocus usage", () => {
    expect(analyze("<input autoFocus />").map((item) => item.ruleId)).toContain("IG007");
  });
});
