import { useRef, useState } from 'react';
import { themes, type ThemeId } from '../data/themes';
import useMotionVisibility from './useMotionVisibility';

type Props = { theme: ThemeId; variant: 'hero' | 'avatar' | 'about' };

export default function Portrait({ theme, variant }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const active = useMotionVisibility(ref);
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const item = themes.find(t => t.id === theme)!;
  const play = active && (hover || pinned);
  return <button ref={ref} type="button" className={`portrait portrait--${variant}`}
    aria-label="Toggle pixel shades on Joel’s portrait" title="Toggle pixel shades" aria-pressed={pinned}
    disabled={!active} data-active={active}
    onPointerEnter={event => { if (event.pointerType === 'mouse') setHover(true); }}
    onPointerLeave={() => setHover(false)}
    onClick={() => { setPinned(!pinned); setHover(false); }}>
    <img draggable={false} src={play ? `/assets/profile/themes/${theme}.gif` : variant === 'avatar' ? item.avatar : item.portrait}
      alt="Joel Laggui Jr. at his laptop" decoding="async" />
  </button>;
}
