import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = process.cwd();
const result = { declarations: {}, enums: {} };
const files = [];
function visitDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) visitDir(full);
    else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts')) files.push(full);
  }
}
visitDir(path.join(root, 'src'));
function visibility(node) {
  return node.modifiers?.some(m => m.kind === ts.SyntaxKind.PrivateKeyword) ? 'private'
    : node.modifiers?.some(m => m.kind === ts.SyntaxKind.ProtectedKeyword) ? 'protected' : 'public';
}
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const clean = node => node?.getText(sf).replace(/\s+/g, ' ').trim() ?? '';
  const parameter = p => ({ name: clean(p.name), type: clean(p.type) || 'unknown', optional: !!p.questionToken,
    visibility: visibility(p), readonly: !!p.modifiers?.some(m => m.kind === ts.SyntaxKind.ReadonlyKeyword) });
  for (const declaration of sf.statements) {
    if (ts.isEnumDeclaration(declaration)) {
      result.enums[declaration.name.text] = { file: path.relative(root, file).replaceAll('\\', '/'),
        values: declaration.members.map(m => m.initializer && ts.isStringLiteral(m.initializer) ? m.initializer.text : clean(m.name)) };
    }
    if (!(ts.isClassDeclaration(declaration) || ts.isInterfaceDeclaration(declaration)) || !declaration.name) continue;
    const fields = [], methods = [];
    for (const member of declaration.members) {
      if (ts.isPropertyDeclaration(member) || ts.isPropertySignature(member)) {
        const prop = ts.getDecorators(member)?.find(d => ts.isCallExpression(d.expression) && clean(d.expression.expression) === 'Prop');
        fields.push({ name: clean(member.name), type: clean(member.type) || 'unknown', optional: !!member.questionToken,
          visibility: visibility(member), readonly: !!member.modifiers?.some(m => m.kind === ts.SyntaxKind.ReadonlyKeyword),
          initializer: clean(member.initializer), schema: prop && ts.isCallExpression(prop.expression) ? clean(prop.expression.arguments[0]) : '' });
      }
      if (ts.isConstructorDeclaration(member)) {
        for (const p of member.parameters) {
          if (p.modifiers?.some(m => [ts.SyntaxKind.PrivateKeyword, ts.SyntaxKind.PublicKeyword, ts.SyntaxKind.ProtectedKeyword, ts.SyntaxKind.ReadonlyKeyword].includes(m.kind))) fields.push({ ...parameter(p), initializer: clean(p.initializer), schema: '' });
        }
      }
      if (ts.isMethodDeclaration(member) || ts.isMethodSignature(member)) methods.push({ name: clean(member.name),
        visibility: visibility(member), params: member.parameters.map(parameter), returnType: clean(member.type),
        async: !!member.modifiers?.some(m => m.kind === ts.SyntaxKind.AsyncKeyword) });
    }
    result.declarations[declaration.name.text] = { name: declaration.name.text,
      kind: ts.isInterfaceDeclaration(declaration) ? 'interface' : 'class',
      file: path.relative(root, file).replaceAll('\\', '/'), fields, methods,
      indexes: [...source.matchAll(/\w+Schema\.index\(([\s\S]*?)\);/g)].map(m => m[0].replace(/\s+/g, ' ')) };
  }
}
const output = process.argv[2];
if (!output) throw new Error('Expected output JSON path');
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(result, null, 2));
console.log(`Extracted ${Object.keys(result.declarations).length} classes/interfaces and ${Object.keys(result.enums).length} enums.`);
