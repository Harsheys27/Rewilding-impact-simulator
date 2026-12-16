import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function InteractionPolish() {
  const { pathname } = useLocation();
  useEffect(() => {
    const preference = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let active: HTMLElement | null = null;
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      active?.style.removeProperty('--polish-x');
      active?.style.removeProperty('--polish-y');
      active?.removeAttribute('data-polish-active');
      active = null;
    };
    const move = (event: PointerEvent) => {
      if (!preference.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)) { reset(); return; }
      const target = event.target.closest<HTMLElement>('.rx-action, .re-action, .rx-biome');
      if (!target || target.closest('.rx-static, .re-still') || target.matches(':disabled,[aria-disabled="true"]')) { reset(); return; }
      if (target !== active) { reset(); active = target; }
      const rect = target.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (event.clientX - rect.left - rect.width / 2) / Math.max(1, rect.width / 2)));
      const y = Math.max(-1, Math.min(1, (event.clientY - rect.top - rect.height / 2) / Math.max(1, rect.height / 2)));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        target.style.setProperty('--polish-x', `${x * 7}px`);
        target.style.setProperty('--polish-y', `${y * 5}px`);
        target.setAttribute('data-polish-active', '');
      });
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    preference.addEventListener('change', reset);
    return () => {
      reset();
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      preference.removeEventListener('change', reset);
    };
  }, [pathname]);
  return null;
}
