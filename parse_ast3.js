const fs = require('fs');
const ts = require('typescript');
const code = fs.readFileSync('src/domains/scheduling/components/calendar-view.tsx', 'utf8');
const sourceFile = ts.createSourceFile('calendar-view.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

let depth = 0;
function printNode(node) {
  if (ts.isJsxElement(node)) {
    const startLine = sourceFile.getLineAndCharacterOfPosition(node.openingElement.getStart()).line + 1;
    const endLine = sourceFile.getLineAndCharacterOfPosition(node.closingElement.getEnd()).line + 1;
    let className = '';
    for (const attr of node.openingElement.attributes.properties) {
      if (attr.name && attr.name.text === 'className' && attr.initializer) {
        className = attr.initializer.text || '<expr>';
      }
    }
    console.log('  '.repeat(depth) + `<${node.openingElement.tagName.getText()} className="${className}"> (Lines: ${startLine}-${endLine})`);
    depth++;
    ts.forEachChild(node, printNode);
    depth--;
  } else if (ts.isJsxSelfClosingElement(node)) {
    const startLine = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;
    console.log('  '.repeat(depth) + `<${node.tagName.getText()} /> (Line: ${startLine})`);
  } else {
    ts.forEachChild(node, printNode);
  }
}

printNode(sourceFile);
