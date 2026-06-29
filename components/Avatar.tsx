import { PEOPLE } from "@/lib/constants";
import type { PersonId } from "@/lib/types";

const SIZES = {
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-xs",
  lg: "h-10 w-10 text-sm",
} as const;

export function Avatar({
  person,
  size = "md",
  ring = false,
}: {
  person: PersonId;
  size?: keyof typeof SIZES;
  ring?: boolean;
}) {
  const meta = PEOPLE[person];
  return (
    <span
      title={meta.name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${meta.gradient} ${SIZES[size]} font-bold text-white shadow-sm ${
        ring ? `ring-2 ring-offset-1 ${meta.ring}` : ""
      }`}
    >
      {meta.short}
    </span>
  );
}

export function UnassignedAvatar({
  size = "md",
}: {
  size?: keyof typeof SIZES;
}) {
  return (
    <span
      title="Atanmadı"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border-2 border-dashed border-slate-300 bg-slate-50 ${SIZES[size]} font-bold text-slate-400`}
    >
      ?
    </span>
  );
}
