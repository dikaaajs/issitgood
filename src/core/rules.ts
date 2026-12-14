import ts from "typescript";
import type { Finding, Severity } from "../types/finding.js";

type Rule = { id: string; title: string; severity: Severity; suggestion: string };

const rule = {
  image: { id: "IG001", title: "Image missing alt text", severity: "error", suggestion: "Add descriptive alt text, or alt=\"\" for decorative images." },
  input: { id: "IG002", title: "Input missing accessible label", severity: "error", suggestion: "Add aria-label/aria-labelledby or associate the input with a label." },
  button: { id: "IG003", title: "Button missing accessible name", severity: "error", suggestion: "Add visible text or an aria-label describing the action." },
  link: { id: "IG004", title: "Link missing accessible name", severity: "error", suggestion: "Add descriptive link text or an aria-label." },
  tab: { id: "IG005", title: "Positive tabIndex", severity: "warning", suggestion: "Prefer tabIndex={0} or native interactive elements." },
  focus: { id: "IG007", title: "Autofocus usage", severity: "warning", suggestion: "Use autoFocus only when the context clearly requires it." }
} satisfies Record<string, Rule>;

function has(tag: ts.JsxOpeningLikeElement, name: string): boolean {
  return tag.attributes.properties.some((a) => ts.isJsxAttribute(a) && a.name.getText() === name);
}

function hasAccessibleName(tag: ts.JsxOpeningLikeElement): boolean {
  return has(tag, "aria-label") || has(tag, "aria-labelledby") || has(tag, "title");
}

function hasContent(node: ts.Node): boolean {
  if (ts.isJsxText(node)) return node.getText().trim().length > 0;
  if (ts.isJsxExpression(node)) return Boolean(node.expression);
  if (ts.isJsxElement(node)) return node.children.some(hasContent);
  return false;
}

function add(sf: ts.SourceFile, node: ts.Node, definition: Rule, message: string, findings: Finding[]): void {
  const pos = sf.getLineAndCharacterOfPosition(node.getStart(sf));
  findings.push({
    ruleId: definition.id, title: definition.title, severity: definition.severity,
    message, suggestion: definition.suggestion, filePath: sf.fileName,
    line: pos.line + 1, column: pos.character + 1
  });
}

export function runRules(sf: ts.SourceFile): Finding[] {
  const findings: Finding[] = [];
  const visit = (node: ts.Node): void => {
    const tag = ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : undefined;
    if (tag) {
      const name = tag.tagName.getText();
      if (name === "img" && !has(tag, "alt")) add(sf, node, rule.image, "Image element is missing an alt attribute.", findings);
      if (name === "input" && !hasAccessibleName(tag) && !has(tag, "id")) add(sf, node, rule.input, "Input has no obvious accessible label.", findings);
      if (name === "button" && !hasAccessibleName(tag) && !hasContent(node)) add(sf, node, rule.button, "Button has no obvious accessible name.", findings);
      if (name === "a" && !hasAccessibleName(tag) && !hasContent(node)) add(sf, node, rule.link, "Link has no obvious accessible name.", findings);
    }
    if (ts.isJsxAttribute(node) && node.name.getText() === "tabIndex" && node.initializer) {
      const value = ts.isStringLiteral(node.initializer) ? Number(node.initializer.text) :
        ts.isJsxExpression(node.initializer) && node.initializer.expression && ts.isNumericLiteral(node.initializer.expression) ? Number(node.initializer.expression.text) : NaN;
      if (value > 0) add(sf, node, rule.tab, "Positive tabIndex changes natural keyboard focus order.", findings);
    }
    if (ts.isJsxAttribute(node) && node.name.getText() === "autoFocus") {
      add(sf, node, rule.focus, "autoFocus moves focus automatically when the component mounts.", findings);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return findings;
}

export const availableRules = Object.values(rule);
