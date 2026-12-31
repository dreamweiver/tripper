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
const ICONS: LucideIcon[] = [Plane, TrainFront, Car, Bike, Ship, Compass, Map, MapPin, Briefcase];

interface Placed {
  Icon: LucideIcon;
  left: number;
  top: number;
  size: number;
  rotate: number;
  opacity: number;
}

// Seeded PRNG so the scatter looks random but is identical on every render.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One icon per grid cell at a random offset inside it: even coverage, no rows or clusters.
function scatter(cols: number, rows: number, seed: number): Placed[] {
  const rand = mulberry32(seed);
  const placed: Placed[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      placed.push({
        Icon: ICONS[((r * cols + c) * 4 + seed) % ICONS.length] ?? Plane,
        left: ((c + 0.1 + rand() * 0.6) / cols) * 100,
        top: ((r + 0.1 + rand() * 0.6) / rows) * 100,
        size: 40 + Math.round(rand() * 16),
        rotate: Math.round(rand() * 44 - 22),
        opacity: 0.12 + rand() * 0.04,
      });
    }
  }
  return placed;
}

const NARROW = scatter(3, 4, 7);
const WIDE = scatter(6, 3, 21);

function Layer({ items, className }: { items: Placed[]; className: string }) {
  return (
    <div className={className}>
      {items.map(({ Icon, left, top, size, rotate, opacity }, i) => (
        <Icon
          key={i}
          strokeWidth={1.6}
          className="absolute text-[#2f7d52]"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            width: size,
            height: size,
            opacity,
            transform: `rotate(${rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}

export function TravelBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden print:hidden"
    >
      <Layer items={NARROW} className="absolute inset-0 min-[900px]:hidden" />
      <Layer items={WIDE} className="absolute inset-0 hidden min-[900px]:block" />
    </div>
  );
}
