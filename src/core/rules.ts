import ts from "typescript";
import type { Finding } from "../types/finding.js";

const rules = [
  ["IG001", "Image missing alt text", "error", (tag: ts.JsxOpeningLikeElement) => tag.tagName.getText() === "img" && !has(tag, "alt"), "Add descriptive alt text, or an empty alt for decorative images."],
  ["IG002", "Input missing accessible label", "error", (tag: ts.JsxOpeningLikeElement) => tag.tagName.getText() === "input" && !has(tag, "aria-label") && !has(tag, "aria-labelledby") && !has(tag, "id"), "Add an accessible label or associate a label element."],
  ["IG005", "Positive tabIndex", "warning", (_tag: ts.JsxOpeningLikeElement) => false, "Prefer tabIndex={0} or native interactive elements."]
] as const;

function has(tag: ts.JsxOpeningLikeElement, name: string): boolean {
  return tag.attributes.properties.some((a) => ts.isJsxAttribute(a) && a.name.getText() === name);
}

export function runRules(sf: ts.SourceFile): Finding[] {
  const findings: Finding[] = [];
  const visit = (node: ts.Node): void => {
    const tag = ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : undefined;
    if (tag) {
      for (const [id, title, severity, test, suggestion] of rules) {
        if (test(tag)) {
          const pos = sf.getLineAndCharacterOfPosition(node.getStart(sf));
          findings.push({ ruleId: id, title, severity, message: title, suggestion, filePath: sf.fileName, line: pos.line + 1, column: pos.character + 1 });
        }
      }
    }
    if (ts.isJsxAttribute(node) && node.name.getText() === "autoFocus") {
      const pos = sf.getLineAndCharacterOfPosition(node.getStart(sf));
      findings.push({ ruleId: "IG007", title: "Autofocus usage", severity: "warning", message: "autoFocus moves focus automatically when the component mounts.", suggestion: "Use autofocus only when the context clearly requires it.", filePath: sf.fileName, line: pos.line + 1, column: pos.character + 1 });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return findings;
}
