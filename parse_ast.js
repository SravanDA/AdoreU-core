const fs = require('fs');
const ts = require('typescript');
const code = fs.readFileSync('src/domains/scheduling/components/calendar-view.tsx', 'utf8');
const sourceFile = ts.createSourceFile('calendar-view.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

function visit(node) {
  if (ts.isJsxElement(node)) {
    const startLine = sourceFile.getLineAndCharacterOfPosition(node.openingElement.getStart()).line + 1;
    const endLine = sourceFile.getLineAndCharacterOfPosition(node.closingElement.getEnd()).line + 1;
    if (startLine === 587 || startLine === 585 || startLine === 710 || startLine === 1035) {
      console.log(`JSX Element at line ${startLine} closes at line ${endLine}`);
    }
  }
  ts.forEachChild(node, visit);
}

visit(sourceFile);
