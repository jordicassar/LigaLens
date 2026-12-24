import { cn } from "@/lib/utils";
import type { FormResult } from "@/lib/types";

const STYLES: Record<FormResult, string> = {
  W: "bg-chart-1 text-white",
  D: "bg-muted-foreground/40 text-white",
  L: "bg-chart-2 text-white",
};

const LABELS: Record<FormResult, string> = { W: "Win", D: "Draw", L: "Loss" };

export default function FormGuide({ form }: { form: FormResult[] }) {
  if (form.length === 0) return <span className="text-xs text-muted-foreground">No games yet</span>;

  return (
    <div className="flex gap-1" aria-label={`Form, oldest to latest: ${form.map((r) => LABELS[r]).join(", ")}`}>
      {form.map((result, i) => (
        <span
          key={i}
          title={LABELS[result]}
          className={cn("flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold", STYLES[result])}
        >
          {result}
        </span>
      ))}
    </div>
  );
}