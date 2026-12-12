export function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-[0.8rem] text-ink-muted" role="separator">
      <span className="h-px flex-1 bg-line" />
      <span>{label}</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
