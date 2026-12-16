import { ArrowLeft, ArrowRight, Blocks, BookOpen, Box, Check, ChevronLeft, ChevronRight, Code2, Copy, Eye, LayoutTemplate, Palette, Sparkles, Wind } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import manifest from '../../../registry.json';
import { demos } from './demos';
import { dataDemos } from './demos-data';
import { moreDemos } from './demos-more';
import { primDemos } from './demos-prims';
import { useHighlighted } from './highlight';
import { motionDemos } from './demos-motion';
import { examplesFor, type Example } from './examples';
import { Tabs } from '@/components/ui/tabs';

interface Item {
  name: string;
  title: string;
  description: string;
  category: string;
  docs?: string;
  registryDependencies?: string[];
}
const ITEMS = manifest.items as Item[];
const CATEGORIES = ['foundation', 'primitive', 'pattern', 'motion'] as const;
const GROUP = { foundation: 'Foundation', primitive: 'Primitives', pattern: 'Patterns', motion: 'Motion' } as const;
/** Pages in sidebar order: Overview, then each group. Previous / Next walk this list. */
const ORDER = ['overview', ...CATEGORIES.flatMap((c) => ITEMS.filter((i) => i.category === c).map((i) => i.name))];
const titleOf = (name: string) => (name === 'overview' ? 'Overview' : (ITEMS.find((i) => i.name === name)?.title ?? name));
const ICON = { foundation: Palette, primitive: Box, pattern: LayoutTemplate, motion: Wind } as const;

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

function Code({ children, label = 'Copy code', language }: { children: string; label?: string; /** e.g. "tsx", "sh"; omit for plain text. */ language?: string }) {
  const tokens = useHighlighted(children, language ?? '');
  return (
    <div className="group relative rounded-lg border border-border bg-code">
      <pre className="overflow-x-auto p-3 pr-10 font-mono text-[11.5px] leading-relaxed text-foreground">{tokens ?? children}</pre>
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
        <Code label="Copy commands" language="sh">{`pnpm create vite@latest my-app --template react-ts\ncd my-app\npnpm add -D tailwindcss @tailwindcss/vite @types/node\npnpm dlx sparse-ui init\npnpm dlx sparse-ui add button input dialog toast tooltip`}</Code>
      </div>
      <div className="space-y-2">
        <SectionLabel>Tell your AI</SectionLabel>
        <Code label="Copy prompt">{`Build the UI with sparse-ui. Run \`pnpm dlx sparse-ui docs --rules\` and follow the rules exactly,\nthen \`pnpm dlx sparse-ui list\` and add only the components you need with \`pnpm dlx sparse-ui add <names>\`.\nKeep the app's own layout; use patterns only when their "Use when" is true.`}</Code>
      </div>
      {CATEGORIES.map((cat) => (
        <div key={cat} className="space-y-1">
          <SectionLabel>{cat === 'pattern' ? 'Patterns, only when the app needs them' : cat === 'motion' ? 'Motion, needs the motion package' : GROUP[cat]}</SectionLabel>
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
      <PrevNext at="overview" go={go} />
    </div>
  );
}

/** Previous / Next through ORDER. `compact`: two small buttons for the top; else labelled cards for the bottom. */
function PrevNext({ at, go, compact }: { at: string; go(name: string): void; compact?: boolean }) {
  const i = ORDER.indexOf(at);
  const prev = i > 0 ? ORDER[i - 1] : undefined;
  const next = i >= 0 && i < ORDER.length - 1 ? ORDER[i + 1] : undefined;
  if (compact)
    return (
      <div className="flex shrink-0 items-center gap-0.5">
        <Tip label={prev ? `Previous: ${titleOf(prev)}` : 'This is the first page'}>
          <Button variant="ghost" size="icon-sm" aria-label="Previous component" disabled={!prev} onClick={() => prev && go(prev)}>
            <ChevronLeft />
          </Button>
        </Tip>
        <span className="min-w-12 text-center text-[11.5px] tabular-nums text-faint">
          {i + 1} / {ORDER.length}
        </span>
        <Tip label={next ? `Next: ${titleOf(next)}` : 'This is the last page'}>
          <Button variant="ghost" size="icon-sm" aria-label="Next component" disabled={!next} onClick={() => next && go(next)}>
            <ChevronRight />
          </Button>
        </Tip>
      </div>
    );
  const card = 'flex min-w-0 flex-1 flex-col gap-0.5 rounded-lg border border-border bg-card px-3 py-2.5 hover:bg-hover';
  return (
    <nav aria-label="Previous and next" className="flex gap-2 border-t border-border pt-5">
      {prev ? (
        <button type="button" onClick={() => go(prev)} className={cn(card, 'items-start text-left')}>
          <span className="flex items-center gap-1 text-[11.5px] text-faint">
            <ArrowLeft className="size-3" /> Previous
          </span>
          <span className="max-w-full truncate text-[13px] font-medium">{titleOf(prev)}</span>
        </button>
      ) : (
        <span className="flex-1" />
      )}
      {next ? (
        <button type="button" onClick={() => go(next)} className={cn(card, 'items-end text-right')}>
          <span className="flex items-center gap-1 text-[11.5px] text-faint">
            Next <ArrowRight className="size-3" />
          </span>
          <span className="max-w-full truncate text-[13px] font-medium">{titleOf(next)}</span>
        </button>
      ) : (
        <span className="flex-1" />
      )}
    </nav>
  );
}

/** One example: title, then a Preview / Code switch over the live preview or its own source. */
function ExampleBlock({ example }: { example: Example }) {
  const [view, setView] = useState('preview');
  const { Component } = example;
  return (
    <section id={example.id} className="scroll-mt-4 space-y-2">
      <div className="flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[13px] font-medium">{example.title}</h3>
          {example.description && <p className="text-[12px] text-muted-foreground">{example.description}</p>}
        </div>
        <Tabs
          variant="segmented"
          aria-label={`${example.title}: view`}
          value={view}
          onValueChange={setView}
          items={[
            { value: 'preview', label: 'Preview', icon: <Eye /> },
            { value: 'code', label: 'Code', icon: <Code2 /> },
          ]}
        />
      </div>
      {view === 'preview' ? (
        <div className="rounded-lg border border-border bg-card p-5">
          <ErrorBoundary resetKey={example.id} onHome={() => location.reload()}>
            <Component />
          </ErrorBoundary>
        </div>
      ) : (
        <Code language="tsx">{example.code}</Code>
      )}
    </section>
  );
}

function ItemPage({ item, go }: { item: Item; go(name: string): void }) {
  const examples = examplesFor(item.name);
  // Items without an example file yet keep their single demo.
  const Demo = examples.length ? undefined : (demos[item.name] ?? dataDemos[item.name] ?? moreDemos[item.name] ?? primDemos[item.name] ?? motionDemos[item.name]);
  const install = item.category === 'foundation' ? 'pnpm dlx sparse-ui init' : `pnpm dlx sparse-ui add ${item.name}`;
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-6 py-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="min-w-0 truncate font-heading text-[16px] font-bold">{item.title}</span>
          {item.category === 'pattern' && <Pill tone="amber">Pattern</Pill>}
          <div className="ml-auto">
            <PrevNext at={item.name} go={go} compact />
          </div>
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
        <Code label="Copy command" language="sh">{install}</Code>
        {item.registryDependencies?.length ? <div className="text-[11.5px] text-faint">Also installs: {item.registryDependencies.join(', ')}</div> : null}
      </div>
      {examples.length > 0 && (
        <div className="space-y-6">
          <SectionLabel>Examples</SectionLabel>
          {examples.map((e) => (
            <ExampleBlock key={e.id} example={e} />
          ))}
        </div>
      )}
      {item.docs && (
        <div className="space-y-1">
          <SectionLabel>{examples.length ? 'API at a glance' : 'Usage'}</SectionLabel>
          <Code language="tsx">{item.docs}</Code>
        </div>
      )}
      <PrevNext at={item.name} go={go} />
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
        sections={CATEGORIES.map((cat) => {
          const Icon = ICON[cat];
          return (
            <NavSection key={cat} title={GROUP[cat]}>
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
          {/* Keyed by page, so a new page starts at the top (Next at the bottom would keep the old scroll). */}
          <div key={page} className="min-h-0 flex-1 overflow-y-auto">
            {item ? <ItemPage item={item} go={go} /> : <Overview go={go} />}
          </div>
        </PageFrame>
      </main>
      <CommandPalette open={palette} setOpen={setPalette} commands={ITEMS.map((i) => ({ id: i.name, keywords: `${i.name} ${i.description}`, label: i.title, icon: ICON[i.category as keyof typeof ICON], run: () => go(i.name) }))} />
    </div>
  );
}
