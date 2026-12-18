import { Check, Copy, FileCode, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pill } from '@/components/ui/pill';
import { Table } from '@/components/ui/table';
import { copyText, findLanguage, languageLabel } from '@/lib/code-languages';

/** Language names
 * languageLabel turns what someone typed after ``` into the name a header shows. Unknown words stay as typed. */
export function Labels() {
  const infos = ['ts', 'tsx', 'py', 'rs', 'sh', 'yml', 'sql', 'html', 'dockerfile', 'mermaid', ''];
  return (
    <Table
      className="max-w-md"
      header={['Info string', 'Label']}
      rows={infos.map((info) => [<code className="font-mono text-[11.5px]">{info || '(empty)'}</code>, languageLabel(info)])}
    />
  );
}

/** Copy to the clipboard
 * copyText tries the Clipboard API, then the older copy command, and says whether either worked. */
export function CopyCommand() {
  const command = 'pnpm dlx sparse-ui add code-block';
  const [result, setResult] = useState<boolean | null>(null);
  return (
    <div className="flex max-w-lg items-center gap-2">
      <code className="flex h-8 min-w-0 flex-1 items-center truncate rounded-md border border-border bg-code px-2.5 font-mono text-[12px]">{command}</code>
      <Button onClick={async () => setResult(await copyText(command))}>
        <Copy /> Copy
      </Button>
      <span className="w-24">
        {result === true && (
          <Pill tone="green" icon={Check}>
            Copied
          </Pill>
        )}
        {result === false && (
          <Pill tone="red" icon={X}>
            Copy failed
          </Pill>
        )}
      </span>
    </div>
  );
}

/** Load a parser
 * findLanguage matches a name, an alias or a file extension. load() fetches the parser the first time only. */
export function LoadParser() {
  const [info, setInfo] = useState('rust');
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready'>('idle');
  const lang = findLanguage(info);
  return (
    <div className="flex max-w-md flex-col gap-2">
      <div className="flex items-center gap-2">
        <Input
          aria-label="Language"
          className="w-40 font-mono"
          value={info}
          onChange={(e) => {
            setInfo(e.target.value);
            setStatus('idle');
          }}
        />
        <Button
          disabled={!lang}
          loading={status === 'loading'}
          onClick={async () => {
            setStatus('loading');
            await lang?.load();
            setStatus('ready');
          }}
        >
          Load parser
        </Button>
      </div>
      <div className="flex h-7 items-center gap-2 text-[12.5px]">
        <FileCode className="size-3.5 text-faint" />
        {lang ? (
          <>
            <span className="font-medium">{lang.name}</span>
            <span className="truncate font-mono text-[11.5px] text-faint">{lang.extensions.map((e) => `.${e}`).join(' ')}</span>
            {status === 'ready' && (
              <Pill tone="green" icon={Check}>
                Loaded
              </Pill>
            )}
          </>
        ) : (
          <span className="text-muted-foreground">No parser for this name: shown as plain text</span>
        )}
      </div>
    </div>
  );
}
