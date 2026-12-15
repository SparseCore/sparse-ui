import { Blocks, BookOpen, Box, Check, Copy, LayoutTemplate, Palette, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CommandPalette } from '@/components/ui/command-palette';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { Pill } from '@/components/ui/pill';
import { SectionLabel } from '@/components/ui/section-label';
import { NavItem, NavSection, Sidebar, WorkspaceHeader } from '@/components/ui/sidebar';
import { PageFrame } from '@/components/ui/page-frame';
import { useToast } from '@/components/ui/toast';
import { Tip } from '@/components/ui/tooltip';
import manifest from '../../../registry.json';
import { demos } from './demos';
import { dataDemos } from './demos-data';
import { moreDemos } from './demos-more';
import { primDemos } from './demos-prims';

interface Item {
  name: string;
  title: string;
  description: string;
  category: string;
  docs?: string;
  registryDependencies?: string[];
}
const ITEMS = manifest.items as Item[];
const ICON = { foundation: Palette, primitive: Box, pattern: LayoutTemplate } as const;

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <Tip label={done ? 'Copied' : label}>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        onClick={() => {
          void navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1200);
        }}
      >
        {done ? <Check /> : <Copy />}
      </Button>
    </Tip>
  );
}

function Code({ children, label = 'Copy code' }: { children: string; label?: string }) {
  return (
    <div className="group relative rounded-lg border border-border bg-code">
      <pre className="overflow-x-auto p-3 pr-10 font-mono text-[11.5px] leading-relaxed text-foreground">{children}</pre>
      <div className="absolute right-1.5 top-1.5 opacity-0 transition group-hover:opacity-100">
        <CopyButton text={children} label={label} />
      </div>
    </div>
  );
}

function Overview({ go }: { go(name: string): void }) {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-6 py-8">
      <div className="space-y-2">
        <div className="font-heading text-[22px] font-bold">sparse-ui</div>
        <p className="max-w-xl text-[13px] text-muted-foreground">
          Copy-in React components in the SparseCore look: dense, calm, exact. Warm neutrals, colour only for meaning, Inter + Space Mono, Lucide icons, light and dark. Tailwind 4 and Radix underneath. You own the code.
        </p>
      </div>
      <div className="space-y-2">
        <SectionLabel>Start</SectionLabel>
        <Code label="Copy commands">{`pnpm create vite@latest my-app --template react-ts\ncd my-app\npnpm add -D tailwindcss @tailwindcss/vite @types/node\npnpm dlx sparse-ui init\npnpm dlx sparse-ui add button input dialog toast tooltip`}</Code>
      </div>
      <div className="space-y-2">
        <SectionLabel>Tell your AI</SectionLabel>
        <Code label="Copy prompt">{`Build the UI with sparse-ui. Run \`pnpm dlx sparse-ui docs --rules\` and follow the rules exactly,\nthen \`pnpm dlx sparse-ui list\` and add only the components you need with \`pnpm dlx sparse-ui add <names>\`.\nKeep the app's own layout; use patterns only when their "Use when" is true.`}</Code>
      </div>
      {(['foundation', 'primitive', 'pattern'] as const).map((cat) => (
        <div key={cat} className="space-y-1">
          <SectionLabel>{cat === 'foundation' ? 'Foundation' : cat === 'primitive' ? 'Primitives' : 'Patterns, only when the app needs them'}</SectionLabel>
          <div className="grid grid-cols-2 gap-2">
            {ITEMS.filter((i) => i.category === cat).map((i) => (
              <button key={i.name} type="button" onClick={() => go(i.name)} className="flex flex-col gap-1 rounded-lg border border-border bg-card p-3 text-left hover:bg-hover">
                <span className="text-[13px] font-medium">{i.title}</span>
                <span className="line-clamp-2 text-[12px] text-muted-foreground">{i.description}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ItemPage({ item }: { item: Item }) {
  const Demo = demos[item.name] ?? dataDemos[item.name] ?? moreDemos[item.name] ?? primDemos[item.name];
  const install = item.category === 'foundation' ? 'pnpm dlx sparse-ui init' : `pnpm dlx sparse-ui add ${item.name}`;
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-6 py-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="font-heading text-[16px] font-bold">{item.title}</span>
          {item.category === 'pattern' && <Pill tone="amber">Pattern</Pill>}
        </div>
        <p className="max-w-2xl text-[13px] text-muted-foreground">{item.description}</p>
      </div>
      {Demo && (
        <div className="rounded-lg border border-border bg-card p-5">
          <ErrorBoundary resetKey={item.name} onHome={() => location.reload()}>
            <Demo />
          </ErrorBoundary>
        </div>
      )}
      <div className="space-y-1">
        <SectionLabel>Install</SectionLabel>
        <Code label="Copy command">{install}</Code>
        {item.registryDependencies?.length ? <div className="text-[11.5px] text-faint">Also installs: {item.registryDependencies.join(', ')}</div> : null}
      </div>
      {item.docs && (
        <div className="space-y-1">
          <SectionLabel>Usage</SectionLabel>
          <Code>{item.docs}</Code>
        </div>
      )}
    </div>
  );
}

export function App() {
  const [page, setPage] = useState(() => location.hash.slice(1) || 'overview');
  const [palette, setPalette] = useState(false);
  const toast = useToast();
  useEffect(() => {
    const on = () => setPage(location.hash.slice(1) || 'overview');
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (name: string) => {
    location.hash = name;
  };
  const item = ITEMS.find((i) => i.name === page);
  return (
    <div className="flex h-full">
      <Sidebar
        header={
          <WorkspaceHeader
            name="sparse-ui"
            detail={`${ITEMS.length} items · v0.1`}
            icon={Blocks}
            menu={[{ label: 'Copy AI prompt', icon: Sparkles, onSelect: () => void navigator.clipboard.writeText('Build the UI with sparse-ui: run `pnpm dlx sparse-ui docs --rules` and follow it.').then(() => toast('Prompt copied')) }]}
          />
        }
        onSearch={() => setPalette(true)}
        nav={<NavItem icon={<BookOpen />} label="Overview" active={page === 'overview'} onClick={() => go('overview')} />}
        sections={(['foundation', 'primitive', 'pattern'] as const).map((cat) => {
          const Icon = ICON[cat];
          return (
            <NavSection key={cat} title={cat === 'foundation' ? 'Foundation' : cat === 'primitive' ? 'Primitives' : 'Patterns'}>
              {ITEMS.filter((i) => i.category === cat).map((i) => (
                <NavItem key={i.name} icon={<Icon className="text-faint" />} label={i.title} active={page === i.name} onClick={() => go(i.name)} />
              ))}
            </NavSection>
          );
        })}
        footer={<span className="flex-1 px-2 text-[11.5px] text-faint">PolyForm Noncommercial · SparseCore</span>}
      />
      <main className="min-w-0 flex-1">
        <PageFrame title={item?.title ?? 'Overview'} actions={item && item.category !== 'foundation' ? <Pill tone="gray">{`sparse-ui add ${item.name}`}</Pill> : undefined}>
          <div className="min-h-0 flex-1 overflow-y-auto">{item ? <ItemPage key={item.name} item={item} /> : <Overview go={go} />}</div>
        </PageFrame>
      </main>
      <CommandPalette open={palette} setOpen={setPalette} commands={ITEMS.map((i) => ({ id: i.name, keywords: `${i.name} ${i.description}`, label: i.title, icon: ICON[i.category as keyof typeof ICON], run: () => go(i.name) }))} />
    </div>
  );
}
