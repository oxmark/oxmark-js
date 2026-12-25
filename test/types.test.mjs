// The published types, checked as a TypeScript project does without skipLibCheck.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";

for (const entry of ["node", "index"]) {
  test(`dist/${entry}.d.ts compiles with the ES2022 library`, () => {
    const program = ts.createProgram(
      [fileURLToPath(new URL(`../dist/${entry}.d.ts`, import.meta.url))],
      {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.NodeNext,
        moduleResolution: ts.ModuleResolutionKind.NodeNext,
        types: [],
        noEmit: true,
      },
    );
    const errors = ts
      .getPreEmitDiagnostics(program)
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"));
    assert.deepEqual(errors, []);
  });
}
