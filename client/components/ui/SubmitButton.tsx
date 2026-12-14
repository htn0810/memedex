import { LoaderIcon } from "@/components/icons/LoaderIcon";

type SubmitButtonProps = {
  label: string;
  pendingLabel: string;
  pending?: boolean;
  disabled?: boolean;
};

export function SubmitButton({ label, pendingLabel, pending = false, disabled = false }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      className="btn btn-primary btn-shine w-full"
      disabled={pending || disabled}
      aria-busy={pending || undefined}
    >
      {pending && <LoaderIcon className="size-4 motion-safe:animate-spin" />}
      {pending ? pendingLabel : label}
    </button>
  );
}
