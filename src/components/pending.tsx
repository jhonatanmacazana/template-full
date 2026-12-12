import { Spinner } from "@/components/ui/spinner";

export function Pending() {
  return (
    <div className="flex h-dvh items-center justify-center">
      <Spinner className="size-6 text-muted-foreground" />
    </div>
  );
}
