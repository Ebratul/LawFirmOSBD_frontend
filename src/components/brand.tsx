import { Scale } from 'lucide-react';

export function Brand() {
  return (
    <span className="flex items-center gap-3 text-lg font-semibold">
      <span className="grid size-8 shrink-0 place-items-center rounded-control bg-green text-white">
        <Scale aria-hidden className="size-5" />
      </span>
      LawFirmOSBD
    </span>
  );
}
