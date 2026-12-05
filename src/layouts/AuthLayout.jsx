import { useEffect, useState } from "react";

const PHRASES = [
  "Draft your first chapter.",
  "Edit with a sharper eye.",
  "Publish before the thought fades.",
  "Write what only you would write.",
];

function TypingLine() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = PHRASES[phraseIndex];
    const speed = deleting ? 28 : 48;

    const timeout = setTimeout(() => {
      if (!deleting) {
        if (text.length < current.length) {
          setText(current.slice(0, text.length + 1));
        } else {
          setTimeout(() => setDeleting(true), 1400);
        }
      } else {
        if (text.length > 0) {
          setText(current.slice(0, text.length - 1));
        } else {
          setDeleting(false);
          setPhraseIndex((i) => (i + 1) % PHRASES.length);
        }
      }
    }, speed);

    return () => clearTimeout(timeout);
  }, [text, deleting, phraseIndex]);

  return (
    <span className="font-display italic text-2xl md:text-3xl text-paper/95">
      {text}
      <span className="inline-block w-[2px] h-[1.1em] bg-gold ml-1 align-middle animate-blink" />
    </span>
  );
}

/**
 * Shared split layout for all auth pages.
 * Left: editorial masthead panel (brand + typing line)
 * Right: the page-specific form, passed as children
 */
export default function AuthLayout({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen w-full flex bg-paper">
      {/* Left masthead panel */}
      <div className="hidden lg:flex lg:w-[44%] relative bg-ribbon bg-grain overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-ribbonDark/40 via-transparent to-ribbonDark/60" />
        <div className="relative z-10 flex flex-col justify-between p-12 xl:p-16 w-full">
          <a href="/" className="flex items-center gap-3 group w-fit">
            <span className="w-9 h-9 rounded-sm bg-paper text-ribbon font-display font-bold text-lg flex items-center justify-center">
              B
            </span>
            <span className="font-display text-xl text-paper tracking-tight">
              BlogGenius <span className="italic text-gold">AI</span>
            </span>
          </a>

          <div className="space-y-6 max-w-md">
            <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-gold/90">
              Vol. I — The Writing Desk
            </p>
            <TypingLine />
            <p className="font-body text-paper/70 text-[15px] leading-relaxed border-l border-gold/30 pl-4">
              A quieter place to draft, revise, and publish — built for
              writers who think in paragraphs, not prompts.
            </p>
          </div>

          <p className="font-sans text-xs text-paper/40 tracking-wide">
            © {new Date().getFullYear()} BlogGenius AI. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-[420px] animate-fadeUp">
          {/* Mobile-only brand mark */}
          <a href="/" className="flex lg:hidden items-center gap-2.5 mb-10 w-fit">
            <span className="w-8 h-8 rounded-sm bg-ribbon text-paper font-display font-bold text-base flex items-center justify-center">
              B
            </span>
            <span className="font-display text-lg text-ink tracking-tight">
              BlogGenius <span className="italic text-ribbon">AI</span>
            </span>
          </a>

          {eyebrow && (
            <p className="font-sans text-[11px] tracking-[0.18em] uppercase text-gold mb-3">
              {eyebrow}
            </p>
          )}
          <h1 className="font-display text-[2rem] leading-tight text-ink mb-2">
            {title}
          </h1>
          {subtitle && (
            <p className="font-body text-inkSoft text-[15px] mb-9 leading-relaxed">
              {subtitle}
            </p>
          )}

          <div className="mt-2">{children}</div>

          {footer && <div className="mt-8 pt-6 border-t border-rule">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
