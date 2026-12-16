import { Volume1, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/components/ui/toast';

/** Slider
 * A number where feel beats precision. Always show the value next to it. */
export function Basic() {
  const [opacity, setOpacity] = useState([80]);
  return (
    <div className="flex w-72 items-center gap-3">
      <Slider value={opacity} onValueChange={setOpacity} aria-label="Opacity" />
      <span className="w-10 shrink-0 text-right font-mono text-[12px] tabular-nums">{opacity[0]}%</span>
    </div>
  );
}

/** With label
 * Label on the left, value on the right, the slider below. */
export function WithLabel() {
  const [size, setSize] = useState([14]);
  return (
    <div className="w-72">
      <div className="mb-1.5 flex justify-between text-[12px]">
        <span className="text-muted-foreground">Font size</span>
        <span className="font-mono tabular-nums">{size[0]} px</span>
      </div>
      <Slider value={size} onValueChange={setSize} min={11} max={20} aria-label="Font size" />
    </div>
  );
}

/** Range
 * Two values give two thumbs, for a minimum and a maximum. */
export function Range() {
  const [price, setPrice] = useState([40, 220]);
  return (
    <div className="w-72">
      <div className="mb-1.5 flex justify-between text-[12px]">
        <span className="text-muted-foreground">Price</span>
        <span className="font-mono tabular-nums">
          €{price[0]} – €{price[1]}
        </span>
      </div>
      <Slider value={price} onValueChange={setPrice} max={500} step={10} aria-label="Price" />
    </div>
  );
}

/** With step and icon
 * step snaps to tens. The icon follows the level and mutes on click. */
export function WithStep() {
  const [volume, setVolume] = useState([50]);
  const v = volume[0] ?? 0;
  const Icon = v === 0 ? VolumeX : v < 50 ? Volume1 : Volume2;
  return (
    <div className="flex w-72 items-center gap-2">
      <Button variant="ghost" size="icon-sm" aria-label={v ? 'Mute' : 'Unmute'} onClick={() => setVolume([v ? 0 : 50])}>
        <Icon />
      </Button>
      <Slider value={volume} onValueChange={setVolume} step={10} aria-label="Volume" />
      <span className="w-10 shrink-0 text-right font-mono text-[12px] tabular-nums">{v}%</span>
    </div>
  );
}

/** Save on release
 * onValueChange moves the thumb, onValueCommit saves once the user lets go. */
export function Commit() {
  const toast = useToast();
  const [days, setDays] = useState([30]);
  return (
    <div className="w-72">
      <Field label="Keep deleted pages for" hint="Saved when you let go.">
        <div className="flex items-center gap-3">
          <Slider value={days} onValueChange={setDays} onValueCommit={([d]) => toast(`Deleted pages are kept for ${d} days`)} min={7} max={90} aria-label="Days to keep deleted pages" />
          <span className="w-16 shrink-0 whitespace-nowrap text-right font-mono text-[12px] tabular-nums">{days[0]} days</span>
        </div>
      </Field>
    </div>
  );
}

/** Disabled
 * Dims the track and thumb. Say why nearby. */
export function Disabled() {
  return (
    <div className="w-72">
      <div className="mb-1.5 flex justify-between text-[12px]">
        <span className="text-muted-foreground">Image quality</span>
        <span className="font-mono tabular-nums">90%</span>
      </div>
      <Slider value={[90]} onValueChange={() => {}} disabled aria-label="Image quality" />
      <div className="mt-1 text-[11.5px] text-faint">Turn on compression to change it.</div>
    </div>
  );
}
