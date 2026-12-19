import { useState, useEffect } from 'react';

interface TypingEffectProps {
  texts: string[];
  speed?: number;
  deleteSpeed?: number;
  delay?: number;
}

const TypingEffect = ({ texts, speed = 100, deleteSpeed = 50, delay = 2000 }: TypingEffectProps) => {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [currentText, setCurrentText] = useState(() => texts[0] ?? '');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [showCursor, setShowCursor] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || texts.length === 0) return;

    const fullText = texts[currentTextIndex] ?? '';

    if (isPaused) {
      const pauseTimeout = setTimeout(() => {
        setIsPaused(false);
        setIsDeleting(true);
      }, delay);
      return () => clearTimeout(pauseTimeout);
    }

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        const next = fullText.substring(0, currentText.length + 1);
        setCurrentText(next);
        if (next === fullText) {
          setIsPaused(true);
        }
      } else {
        const next = fullText.substring(0, currentText.length - 1);
        setCurrentText(next);
        if (next === '') {
          setIsDeleting(false);
          setCurrentTextIndex((prevIndex) => (prevIndex + 1) % texts.length);
        }
      }
    }, isDeleting ? deleteSpeed : speed);

    return () => clearTimeout(timeout);
  }, [currentText, isDeleting, isPaused, currentTextIndex, texts, speed, deleteSpeed, delay, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const cursorInterval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 500);

    return () => clearInterval(cursorInterval);
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <span className="text-primary-soft font-semibold">
        {texts[0] ?? ''}
      </span>
    );
  }

  return (
    <span className="text-primary-soft font-semibold inline-block">
      {currentText}
      <span
        className={`${showCursor ? 'opacity-100' : 'opacity-0'} text-primary-bright transition-opacity duration-100`}
        aria-hidden="true"
      >
        |
      </span>
    </span>
  );
};

export default TypingEffect;
