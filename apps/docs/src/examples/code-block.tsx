import { KeyRound } from 'lucide-react';
import { useState } from 'react';
import { CodeBlock, CopyButton } from '@/components/ui/code-block';
import { Input } from '@/components/ui/input';
import { ToggleGroup } from '@/components/ui/toggle-group';

/** Shell command
 * The header names the language and holds the copy button. wrap keeps a long command on screen. */
export function Command() {
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <CodeBlock language="sh" code="pnpm dlx sparse-ui init" />
      <CodeBlock
        language="sh"
        wrap
        code={`curl -X POST https://api.example.com/v1/exports -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"format":"csv","from":"2031-03-01","to":"2031-03-31"}'`}
      />
    </div>
  );
}

/** File with line numbers
 * title shows a file name instead of the language. */
export function File() {
  const code = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 1441 },
});`;
  return <CodeBlock className="max-w-xl" language="ts" title="vite.config.ts" lineNumbers code={code} />;
}

/** Marked lines
 * highlightLines marks the lines a step changes, so the reader finds them in the whole file. */
export function MarkedLines() {
  const code = `services:
  api:
    image: ghcr.io/acme/api:1.14.2
    ports:
      - "8080:8080"
    environment:
      DATABASE_URL: postgres://api@db:5432/api
      LOG_LEVEL: info
  db:
    image: postgres:17`;
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <p className="text-[12.5px] text-muted-foreground">
        <span className="font-medium text-foreground">Step 2.</span> Point the API at the database and lower the log level.
      </p>
      <CodeBlock language="yaml" title="compose.yaml" lineNumbers highlightLines={[7, 8]} code={code} />
    </div>
  );
}

/** Inside text
 * compact drops the header; the copy button shows on hover or focus. */
export function InText() {
  return (
    <div className="flex max-w-xl flex-col gap-2 text-[13px]">
      <p>Create a token for the build server, then add it to the environment:</p>
      <CodeBlock compact language="sh" code="export SPARSE_TOKEN=sk_test_7f3a9c1e" />
      <p className="text-muted-foreground">The token is shown once. Rotate it from Settings when someone leaves the team.</p>
    </div>
  );
}

const samples: Record<string, { title: string; code: string }> = {
  yaml: { title: 'deploy.yaml', code: 'region: eu-central\nreplicas: 3\nhealth:\n  path: /healthz\n  interval: 10s' },
  json: { title: 'package.json', code: '{\n  "name": "@acme/web",\n  "private": true,\n  "scripts": { "dev": "vite", "build": "vite build" }\n}' },
  sql: { title: 'overdue.sql', code: "select id, customer, total\nfrom invoices\nwhere status = 'overdue'\norder by due_date\nlimit 20;" },
  rust: { title: 'main.rs', code: 'fn main() {\n    let names = ["Mara", "Ivo", "Lena"];\n    for name in names.iter() {\n        println!("Hello, {name}");\n    }\n}' },
};

/** Languages
 * Each parser loads the first time it is used; until then the plain text shows, so nothing jumps. */
export function Languages() {
  const [lang, setLang] = useState('yaml');
  const sample = samples[lang]!;
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <ToggleGroup
        aria-label="Language"
        value={lang}
        onValueChange={(v) => v && setLang(v)}
        items={[
          { value: 'yaml', label: 'YAML' },
          { value: 'json', label: 'JSON' },
          { value: 'sql', label: 'SQL' },
          { value: 'rust', label: 'Rust' },
        ]}
        className="self-start"
      />
      <CodeBlock language={lang} title={sample.title} code={sample.code} />
    </div>
  );
}

/** Copy button alone
 * CopyButton works next to any text, such as an API token in a read-only field. */
export function TokenField() {
  const token = 'sk_test_51Hq8Lr2eZvKYlo2C0aF3';
  return (
    <div className="flex max-w-md flex-col gap-1.5">
      <label htmlFor="api-token" className="flex items-center gap-1.5 text-[12px] font-medium">
        <KeyRound className="size-3.5 text-faint" /> API token
      </label>
      <div className="flex items-center gap-1.5">
        <Input id="api-token" readOnly value={token} className="font-mono text-[12px]" onFocus={(e) => e.target.select()} />
        <CopyButton text={token} label="Copy token" withText className="h-8 border border-border bg-card shadow-xs" />
      </div>
    </div>
  );
}
