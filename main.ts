// Fastest Nested JSON Flattener to Dotted CSV
//
// Reads the single /input/<id>.in file (a JSON array of objects; piped
// stdin also works for the public sample), flattens nested plain objects
// into dotted column names, keeps arrays as compact JSON text, and writes
// a deterministic CSV table to /output/<id>.out.
//
// Speed notes: the input is parsed once with JSON.parse. A trie of key
// paths caches each dotted name and its column index, so a repeated path
// is never rebuilt or rehashed as a string; a null-prototype map resolves
// the one collision a trie cannot see ({"a.b":1} vs {"a":{"b":2}} name
// the same column). Rows are stored sparse -- only non-empty cells, as
// flat [columnIndex, escapedText, ...] pairs -- because real tables here
// are far wider than any single row. After the column names are sorted
// (JavaScript's default string order), each row's pairs are remapped to
// sorted positions, insertion-sorted (rows are short), and emitted with
// prebuilt comma runs for the empty gaps, all joined in one final string.
//
// Cell forms: strings as-is, numbers/booleans via String(), arrays via
// JSON.stringify, null and missing fields empty (a null still names its
// column; an empty object names none). A field is quoted exactly when it
// holds a comma, a double quote, LF or CR, with inner quotes doubled.
// Every line, header included, ends with one LF.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, fstatSync } from 'node:fs';

const NEEDS_QUOTE = /[",\n\r]/;

function escape(field) {
  return NEEDS_QUOTE.test(field)
    ? '"' + field.replaceAll('"', '""') + '"'
    : field;
}

function convert(text) {
  const data = JSON.parse(text);
  const names = [];                       // provisional column names
  const columnOf = Object.create(null);   // dotted name -> column index
  const root = { name: '', idx: -1, kids: Object.create(null) };
  const rows = new Array(data.length);

  function flatten(obj, node, row) {
    for (const key in obj) {
      let child = node.kids[key];
      if (child === undefined) {
        child = {
          name: node.name === '' ? key : node.name + '.' + key,
          idx: -1,
          kids: Object.create(null),
        };
        node.kids[key] = child;
      }
      const value = obj[key];
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        flatten(value, child, row);
        continue;
      }
      if (child.idx < 0) {
        let idx = columnOf[child.name];
        if (idx === undefined) {
          idx = names.length;
          columnOf[child.name] = idx;
          names.push(child.name);
        }
        child.idx = idx;
      }
      if (value === null || value === '') continue; // empty cell, column named
      const t = typeof value;
      const cell = t === 'string' ? value
        : t === 'object' ? JSON.stringify(value)
        : String(value);
      row.push(child.idx, escape(cell));
    }
  }

  for (let i = 0; i < data.length; i++) {
    const row = [];
    flatten(data[i], root, row);
    rows[i] = row;
  }

  const sorted = names.slice().sort();
  const nCols = sorted.length;
  const rank = new Int32Array(nCols); // provisional index -> sorted position
  for (let pos = 0; pos < nCols; pos++) rank[columnOf[sorted[pos]]] = pos;

  const commas = new Array(nCols + 1);
  commas[0] = '';
  for (let i = 1; i <= nCols; i++) commas[i] = commas[i - 1] + ',';

  const pieces = [sorted.map(escape).join(','), '\n'];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let i = 0; i < row.length; i += 2) row[i] = rank[row[i]];
    // Insertion sort the flat pairs by sorted position; rows are short.
    for (let i = 2; i < row.length; i += 2) {
      const pos = row[i];
      const cell = row[i + 1];
      let j = i - 2;
      while (j >= 0 && row[j] > pos) {
        row[j + 2] = row[j];
        row[j + 3] = row[j + 1];
        j -= 2;
      }
      row[j + 2] = pos;
      row[j + 3] = cell;
    }
    let prev = -1;
    for (let i = 0; i < row.length; i += 2) {
      pieces.push(commas[prev < 0 ? row[i] : row[i] - prev], row[i + 1]);
      prev = row[i];
    }
    // Trailing empty fields: commas to reach the last column, then LF.
    // With no cells at all this is the whole (empty) row.
    if (prev < 0) pieces.push(nCols > 0 ? commas[nCols - 1] : '', '\n');
    else pieces.push(commas[nCols - 1 - prev], '\n');
  }
  return pieces.join('');
}

// Grading reads /input/<id>.in with stdin closed; the public sample pipes
// stdin. A pipe (or a redirected file) on stdin selects the sample mode.
let piped = false;
try {
  const st = fstatSync(0);
  piped = st.isFIFO() || (st.isFile() && st.size > 0);
} catch { /* stdin closed: grading mode */ }

if (piped) {
  process.stdout.write(convert(readFileSync(0, 'utf8')));
} else {
  let inputName = '';
  for (const name of readdirSync('/input')) {
    if (name.endsWith('.in')) { inputName = name; break; }
  }
  const out = convert(readFileSync('/input/' + inputName, 'utf8'));
  mkdirSync('/output', { recursive: true });
  writeFileSync('/output/' + inputName.slice(0, -3) + '.out', out);
}
