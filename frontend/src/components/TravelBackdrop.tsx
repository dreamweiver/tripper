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
  { Icon: Plane, position: "right-[8%] top-[40%] h-14 w-14 rotate-12 opacity-[0.16]" },
  { Icon: TrainFront, position: "left-[8%] top-[42%] h-12 w-12 -rotate-6 opacity-[0.14]" },
  { Icon: Briefcase, position: "left-[44%] top-[52%] h-11 w-11 -rotate-6 opacity-[0.13]" },
  { Icon: Car, position: "right-[10%] top-[66%] h-14 w-14 opacity-[0.14]" },
  { Icon: Compass, position: "left-[24%] top-[68%] h-11 w-11 rotate-12 opacity-[0.14]" },
  { Icon: Ship, position: "left-[48%] top-[80%] h-14 w-14 -rotate-3 opacity-[0.14]" },
  { Icon: Bike, position: "left-[6%] bottom-[7%] h-14 w-14 -rotate-3 opacity-[0.15]" },
  { Icon: Map, position: "right-[34%] bottom-[22%] h-11 w-11 rotate-6 opacity-[0.13]" },
  { Icon: MapPin, position: "right-[7%] bottom-[7%] h-12 w-12 opacity-[0.15]" },
  // Top row: only on wider screens, where the header area has free space.
  {
    Icon: Ship,
    position: "hidden min-[900px]:block left-[10%] top-[6%] h-12 w-12 rotate-6 opacity-[0.14]",
  },
  {
    Icon: Plane,
    position: "hidden min-[900px]:block left-[38%] top-[4%] h-14 w-14 -rotate-12 opacity-[0.15]",
  },
  {
    Icon: Compass,
    position: "hidden min-[900px]:block right-[34%] top-[8%] h-11 w-11 rotate-12 opacity-[0.14]",
  },
  {
    Icon: Bike,
    position: "hidden min-[900px]:block right-[10%] top-[5%] h-14 w-14 -rotate-3 opacity-[0.15]",
  },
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
