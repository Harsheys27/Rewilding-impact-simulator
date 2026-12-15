import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Reveal } from './Reveal';

describe('Accessible cinematic reveal', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

    vi.stubGlobal('matchMedia', vi.fn(() => ({
      matches: false,
    })));
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('renders content without IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined);

    act(() => {
      root.render(<Reveal>Ecological evidence</Reveal>);
    });

    expect(container.textContent).toContain('Ecological evidence');
  });

  it('respects reduced motion preference', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      matches: true,
    })));

    const observer = vi.fn();
    vi.stubGlobal('IntersectionObserver', observer);

    act(() => {
      root.render(<Reveal>Research laboratory</Reveal>);
    });

    expect(observer).not.toHaveBeenCalled();
    expect(container.textContent).toContain('Research laboratory');
  });

  it('limits animation delays', () => {
    vi.stubGlobal('IntersectionObserver', undefined);

    act(() => {
      root.render(<Reveal delay={5000}>Atlas</Reveal>);
    });

    const element = container.firstElementChild as HTMLElement;

    expect(
      element.style.getPropertyValue('--reveal-delay'),
    ).toBe('300ms');
  });

  it('disconnects its observer after unmounting', () => {
    const disconnect = vi.fn();

    class Observer {
      observe() {}
      disconnect = disconnect;
    }

    vi.stubGlobal('IntersectionObserver', Observer);

    act(() => {
      root.render(<Reveal>Atlas</Reveal>);
    });

    act(() => {
      root.render(null);
    });

    expect(disconnect).toHaveBeenCalled();
  });
});
