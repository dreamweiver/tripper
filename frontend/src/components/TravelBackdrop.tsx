import {
  Bike,
  Briefcase,
  Car,
  Compass,
  Map,
  MapPin,
  Plane,
  Ship,
  TrainFront,
  type LucideIcon,
} from "lucide-react";

// Faint green line icons scattered behind the app, covering every travel mode (plane, train,
// car, bike, cruise) plus trip gear. Decorative only: sits below all content (-z-10 inside the
// isolated app root), ignores pointer events and is hidden in print.
const ITEMS: { Icon: LucideIcon; position: string }[] = [
  { Icon: Plane, position: "right-[7%] top-[40%] h-14 w-14 rotate-12 opacity-[0.16]" },
  { Icon: TrainFront, position: "left-[6%] top-[40%] h-12 w-12 -rotate-6 opacity-[0.14]" },
  { Icon: Compass, position: "left-[3%] top-[62%] h-12 w-12 opacity-[0.14]" },
  { Icon: Briefcase, position: "right-[30%] top-[38%] h-11 w-11 -rotate-6 opacity-[0.14]" },
  { Icon: Car, position: "right-[4%] top-[56%] h-14 w-14 opacity-[0.14]" },
  { Icon: Map, position: "bottom-[24%] left-[24%] h-12 w-12 rotate-6 opacity-[0.13]" },
  { Icon: Bike, position: "bottom-[10%] left-[6%] h-14 w-14 -rotate-3 opacity-[0.15]" },
  { Icon: Ship, position: "bottom-[16%] right-[26%] h-14 w-14 opacity-[0.14]" },
  { Icon: MapPin, position: "bottom-[6%] right-[7%] h-12 w-12 opacity-[0.15]" },
];

export function TravelBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden print:hidden"
    >
      {ITEMS.map(({ Icon, position }, i) => (
        <Icon key={i} strokeWidth={1.6} className={`absolute text-[#2f7d52] ${position}`} />
      ))}
    </div>
  );
}
