import {
  Accessibility,
  CalendarDays,
  Clock,
  FileDown,
  Cloud,
  MapPin,
  Map as MapIcon,
  Route,
  Share2,
  Smartphone,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export interface Feature {
  Icon: LucideIcon;
  title: string;
  description: string;
}

export const FEATURES: Feature[] = [
  { Icon: MapPin, title: "Trips", description: "Destination search, dates & photo" },
  { Icon: CalendarDays, title: "Daily itinerary", description: "Add stops, notes, jump to a day" },
  { Icon: Route, title: "Travel times", description: "Walk, cycle or drive between stops" },
  { Icon: Clock, title: "Opening hours", description: "Warns if a stop is closed" },
  { Icon: Utensils, title: "Meals & nearby", description: "Meal slots and places around you" },
  { Icon: MapIcon, title: "Map view", description: "All stops on an interactive map" },
  { Icon: FileDown, title: "Download as PDF", description: "Save your itinerary as a PDF" },
  { Icon: Share2, title: "Print & share", description: "Print or email your plan for offline" },
  { Icon: Smartphone, title: "Installable PWA", description: "Works great on your phone" },
  { Icon: Accessibility, title: "Accessible", description: "Keyboard and screen-reader friendly" },
  {
    Icon: Cloud,
    title: "Synced to your account",
    description: "Your trips follow you across devices",
  },
];

export const VISIBLE = 3;
