import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function Reveal({
  children,
  delay = 0,
  className = '',
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(element);

    if (element.getBoundingClientRect().top >= window.innerHeight) {
      setArmed(true);
    }

    const fallback = window.setTimeout(() => {
      setVisible(true);
      observer.disconnect();
    }, 4000);

    return () => {
      window.clearTimeout(fallback);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`cinematic-reveal ${className}`}
      data-visible={visible}
      data-armed={armed}
      onFocusCapture={() => setVisible(true)}
      style={{
        '--reveal-delay': `${Math.max(0, Math.min(delay, 300))}ms`,
      } as CSSProperties}
    >
      {children}
    </div>
  );
}
