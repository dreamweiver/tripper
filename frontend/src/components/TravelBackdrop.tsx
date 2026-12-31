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
  { Icon: Plane, position: "left-[34%] top-[46%] h-12 w-12 rotate-[-18deg] opacity-[0.15]" },
  { Icon: TrainFront, position: "left-[6%] top-[40%] h-12 w-12 -rotate-6 opacity-[0.14]" },
  { Icon: Car, position: "right-[6%] top-[58%] h-14 w-14 rotate-3 opacity-[0.14]" },
  { Icon: Ship, position: "left-[44%] top-[78%] h-14 w-14 -rotate-3 opacity-[0.14]" },
  { Icon: Bike, position: "left-[7%] bottom-[8%] h-14 w-14 -rotate-3 opacity-[0.15]" },
  { Icon: Plane, position: "right-[8%] top-[38%] h-14 w-14 rotate-12 opacity-[0.16]" },
  { Icon: Compass, position: "left-[16%] top-[62%] h-11 w-11 rotate-12 opacity-[0.14]" },
  { Icon: Briefcase, position: "right-[32%] top-[40%] h-11 w-11 -rotate-6 opacity-[0.14]" },
  { Icon: Map, position: "left-[30%] top-[66%] h-12 w-12 rotate-6 opacity-[0.13]" },
  { Icon: MapPin, position: "right-[8%] bottom-[7%] h-12 w-12 opacity-[0.15]" },
  { Icon: Car, position: "left-[3%] top-[54%] h-10 w-10 -rotate-6 opacity-[0.12]" },
  { Icon: TrainFront, position: "right-[22%] top-[66%] h-12 w-12 rotate-6 opacity-[0.14]" },
  { Icon: Ship, position: "right-[5%] top-[78%] h-11 w-11 rotate-6 opacity-[0.12]" },
  { Icon: Bike, position: "left-[52%] top-[54%] h-11 w-11 rotate-6 opacity-[0.13]" },
  { Icon: Compass, position: "right-[30%] bottom-[6%] h-10 w-10 -rotate-12 opacity-[0.13]" },
  { Icon: MapPin, position: "left-[24%] top-[40%] h-10 w-10 -rotate-6 opacity-[0.14]" },
  { Icon: Briefcase, position: "left-[20%] bottom-[7%] h-10 w-10 rotate-6 opacity-[0.13]" },
  { Icon: Map, position: "right-[18%] top-[48%] h-10 w-10 -rotate-3 opacity-[0.12]" },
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
