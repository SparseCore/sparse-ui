import { Check, CircleAlert, Lock, Play, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CodeEditor, type CodeIssue } from '@/components/ui/code-editor';
import { Pill } from '@/components/ui/pill';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Table } from '@/components/ui/table';

const KNOWN_KEYS = ['name', 'region', 'replicas', 'schedule', 'notify'];

/** Checks a small deploy config: tabs, a missing `name`, and keys this tool does not know. */
function checkConfig(text: string): CodeIssue[] {
  const issues: CodeIssue[] = [];
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    if (line.includes('\t')) issues.push({ line: i + 1, message: 'YAML does not allow tabs for indentation: use two spaces.' });
    const key = /^(\w+):/.exec(line)?.[1];
    if (key && !KNOWN_KEYS.includes(key)) issues.push({ line: i + 1, severity: 'warning', message: `Unknown key "${key}": it is ignored.` });
  });
  if (!lines.some((l) => /^name:/.test(l))) issues.push({ line: 1, message: 'Missing required key "name".' });
  return issues;
}

/** Live checks
 * check runs 300 ms after typing stops. Issues show in the gutter and under the line on hover. */
export function LiveCheck() {
  const [text, setText] = useState('region: eu-central\nreplicas: 3\nschedule: "0 3 * * *"\nretries: 2\nnotify:\n  - ops@example.com\n');
  const issues = checkConfig(text);
  const errors = issues.filter((i) => i.severity !== 'warning').length;
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <CodeEditor aria-label="Deploy config" className="h-48" language="yaml" value={text} onChange={setText} check={checkConfig} />
      <div className="flex items-center gap-1.5">
        {errors > 0 && (
          <Pill tone="red" icon={CircleAlert}>
            {errors} {errors === 1 ? 'error' : 'errors'}
          </Pill>
        )}
        {issues.length - errors > 0 && (
          <Pill tone="amber" icon={TriangleAlert}>
            {issues.length - errors} {issues.length - errors === 1 ? 'warning' : 'warnings'}
          </Pill>
        )}
        {issues.length === 0 && (
          <Pill tone="green" icon={Check}>
            Valid
          </Pill>
        )}
      </div>
    </div>
  );
}

/** JSON.parse errors at their line. Browsers say "at position 42" or "(line 3 column 5)". */
function checkJson(text: string): CodeIssue[] {
  if (!text.trim()) return [];
  try {
    JSON.parse(text);
    return [];
  } catch (err) {
    const message = (err as Error).message;
    const line = /line (\d+)/.exec(message)?.[1];
    if (line) return [{ line: Number(line), message }];
    const pos = /position (\d+)/.exec(message)?.[1];
    return [pos ? { from: Number(pos), to: Number(pos) + 1, message } : { line: 1, message }];
  }
}

/** JSON with parse errors
 * The parser's own message, on the line it names. The trailing comma after true is reported at the closing brace. */
export function JsonErrors() {
  const [text, setText] = useState('{\n  "theme": "system",\n  "fontSize": 13,\n  "autosave": true,\n}');
  return <CodeEditor aria-label="settings.json" className="h-40 max-w-xl" language="json" value={text} onChange={setText} check={checkJson} />;
}

const invoices = [
  { id: 'INV-1042', customer: 'Northwind', total: 1840, status: 'overdue' },
  { id: 'INV-1043', customer: 'Brightline', total: 620, status: 'paid' },
  { id: 'INV-1044', customer: 'Kestrel Labs', total: 3125, status: 'overdue' },
  { id: 'INV-1045', customer: 'Halden & Co', total: 410, status: 'open' },
  { id: 'INV-1046', customer: 'Northwind', total: 990, status: 'paid' },
];

/** A tiny stand-in for a database: `from invoices`, an optional `where status = '…'` and `limit n`. */
function runQuery(sql: string): { rows: typeof invoices } | { error: string } {
  const table = /from\s+(\w+)/i.exec(sql)?.[1];
  if (!table) return { error: 'Missing "from": name a table.' };
  if (table !== 'invoices') return { error: `Table "${table}" does not exist. Try "invoices".` };
  const status = /where\s+status\s*=\s*'(\w+)'/i.exec(sql)?.[1];
  const limit = Number(/limit\s+(\d+)/i.exec(sql)?.[1] ?? Infinity);
  return { rows: invoices.filter((r) => !status || r.status === status).slice(0, limit) };
}

/** Query editor
 * An SQL editor with a Run button above its results. Ctrl/⌘S runs it too, through onSave. */
export function QueryEditor() {
  const [sql, setSql] = useState("select id, customer, total\nfrom invoices\nwhere status = 'overdue'\nlimit 10;");
  const [result, setResult] = useState<ReturnType<typeof runQuery> | null>(null);
  const run = () => setResult(runQuery(sql));
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11.5px] text-faint">overdue.sql</span>
        <Button variant="primary" onClick={run}>
          <Play /> Run
        </Button>
      </div>
      <CodeEditor aria-label="Query" className="h-32" language="sql" value={sql} onChange={setSql} onSave={run} />
      {result &&
        ('error' in result ? (
          <p className="text-[12.5px] text-red">{result.error}</p>
        ) : (
          <>
            <Table
              header={['ID', 'Customer', 'Total']}
              align={['start', 'start', 'end']}
              rows={result.rows.map((r) => [<span className="font-mono text-[11.5px]">{r.id}</span>, r.customer, `€${r.total.toLocaleString('en')}`])}
            />
            <span className="text-[11.5px] text-faint">{result.rows.length} rows</span>
          </>
        ))}
    </div>
  );
}

/** Read-only
 * readOnly keeps search, selection and copy, but takes no typing. Switch it to edit. */
export function ReadOnly() {
  const [locked, setLocked] = useState(true);
  const [text, setText] = useState('#!/bin/sh\nset -eu\npnpm install --frozen-lockfile\npnpm build\nrsync -a dist/ deploy@web-1:/srv/app/\n');
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 font-mono text-[11.5px] text-faint">
          {locked && <Lock className="size-3" />} deploy.sh
        </span>
        <span className="flex items-center gap-2 text-[12px] text-muted-foreground">
          Read-only
          <Switch label="Read-only" checked={locked} onChange={setLocked} />
        </span>
      </div>
      <CodeEditor aria-label="deploy.sh" className="h-36" language="sh" value={text} onChange={setText} readOnly={locked} />
    </div>
  );
}

/** Save with Ctrl/⌘S
 * onSave runs on the shortcut. Compare with the saved text to show whether there is anything to save. */
export function SaveShortcut() {
  const [saved, setSaved] = useState('[server]\nhost = "0.0.0.0"\nport = 8080\n\n[log]\nlevel = "info"\n');
  const [text, setText] = useState(saved);
  const dirty = text !== saved;
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <div className="flex h-7 items-center justify-between">
        <span className="font-mono text-[11.5px] text-faint">config.toml</span>
        {dirty ? (
          <Button onClick={() => setSaved(text)}>Save</Button>
        ) : (
          <span className="flex items-center gap-1 text-[12px] text-muted-foreground">
            <Check className="size-3.5 text-green" /> Saved
          </span>
        )}
      </div>
      <CodeEditor aria-label="config.toml" className="h-44" language="toml" value={text} onChange={setText} onSave={() => setSaved(text)} />
    </div>
  );
}

const snippets: Record<string, string> = {
  py: 'def total(items):\n    return sum(i.price * i.qty for i in items)\n',
  ts: 'export function total(items: Item[]): number {\n  return items.reduce((s, i) => s + i.price * i.qty, 0);\n}\n',
  rust: 'fn total(items: &[Item]) -> f64 {\n    items.iter().map(|i| i.price * i.qty).sum()\n}\n',
  go: 'func Total(items []Item) float64 {\n\tsum := 0.0\n\tfor _, i := range items {\n\t\tsum += i.Price * i.Qty\n\t}\n\treturn sum\n}\n',
};

/** Language switcher
 * language can change at any time: the editor swaps the parser in place instead of starting over. */
export function LanguageSwitch() {
  const [language, setLanguage] = useState('py');
  const [text, setText] = useState(snippets.py!);
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <Select
        aria-label="Language"
        className="w-40"
        value={language}
        onChange={(e) => {
          setLanguage(e.target.value);
          setText(snippets[e.target.value]!);
        }}
      >
        <option value="py">Python</option>
        <option value="ts">TypeScript</option>
        <option value="rust">Rust</option>
        <option value="go">Go</option>
      </Select>
      <CodeEditor aria-label="Function" className="h-40" language={language} value={text} onChange={setText} />
    </div>
  );
}
