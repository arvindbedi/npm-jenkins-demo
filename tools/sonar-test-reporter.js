'use strict';

// node:test reporter that writes SonarQube's "generic test execution" XML.
// Kept outside scripts/ so it is not counted as application code by Sonar.
const path = require('node:path');

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

module.exports = async function* sonarReporter(source) {
  const files = new Map();

  for await (const { type, data } of source) {
    if (type !== 'test:pass' && type !== 'test:fail') continue;
    // Skip suites, and the per-file wrapper entries that Node 20 emits.
    if (data.details.type === 'suite' || !data.file) continue;
    if (path.resolve(data.name) === path.resolve(data.file)) continue;

    const file = path.relative(process.cwd(), data.file);
    const name = escapeXml(data.name);
    let body = '';
    if (data.skip !== undefined || data.todo !== undefined) {
      body = '<skipped message="skipped"/>';
    } else if (type === 'test:fail') {
      body = `<failure message="${escapeXml(data.details.error.message)}"/>`;
    }

    if (!files.has(file)) files.set(file, []);
    files
      .get(file)
      .push(`<testCase name="${name}" duration="${Math.round(data.details.duration_ms)}">${body}</testCase>`);
  }

  yield '<testExecutions version="1">\n';
  for (const [file, cases] of files) {
    yield `  <file path="${escapeXml(file)}">\n    ${cases.join('\n    ')}\n  </file>\n`;
  }
  yield '</testExecutions>\n';
};
