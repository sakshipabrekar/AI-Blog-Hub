export function LoadingState({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex items-center gap-3 font-sans text-sm text-inkSoft">
        <span className="w-4 h-4 border-2 border-ribbon border-t-transparent rounded-full animate-spin" />
        {label}
      </div>
    </div>
  );
}

export function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-lg text-ink mb-2">Couldn't load this</p>
      <p className="font-body text-inkSoft text-sm mb-5 max-w-sm">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="font-sans text-sm text-ribbon hover:text-ribbonDark underline underline-offset-4 decoration-rule"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-rule rounded-sm">
      <p className="font-display text-lg text-ink mb-2">{title}</p>
      {subtitle && (
        <p className="font-body text-inkSoft text-sm mb-5 max-w-sm">
          {subtitle}
        </p>
      )}
      {action}
    </div>
  );
}
