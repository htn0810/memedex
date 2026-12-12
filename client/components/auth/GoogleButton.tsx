import { GoogleIcon } from "@/components/icons/GoogleIcon";

export function GoogleButton({ label }: { label: string }) {
  return (
    <button type="button" className="btn btn-light btn-shine w-full">
      <GoogleIcon className="size-[18px]" />
      {label}
    </button>
  );
}
