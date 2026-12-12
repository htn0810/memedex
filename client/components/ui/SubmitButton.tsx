import { LoaderIcon } from "@/components/icons/LoaderIcon";

type SubmitButtonProps = {
  label: string;
  pendingLabel: string;
  /** Static stand-in for the form's pending state until logic lands. */
  pending?: boolean;
};

export function SubmitButton({ label, pendingLabel, pending = false }: SubmitButtonProps) {
  return (
    <button type="submit" className="btn btn-primary btn-shine w-full" disabled={pending} aria-busy={pending || undefined}>
      {pending && <LoaderIcon className="size-4 motion-safe:animate-spin" />}
      {pending ? pendingLabel : label}
    </button>
  );
}
