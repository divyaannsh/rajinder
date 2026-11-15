import {
  Award, BadgeIndianRupee, Building2, CalendarCheck, Cog, Container, Droplets, Factory, Fan, Gauge,
  PhoneCall, Pill, Printer, RefreshCw, Settings, ShieldCheck, SlidersHorizontal, Snowflake, Truck,
  Warehouse, Wind, Wrench, type LucideProps,
} from "lucide-react";

const icons = {
  Award, BadgeIndianRupee, Building2, CalendarCheck, Cog, Container, Droplets, Factory, Fan, Gauge,
  PhoneCall, Pill, Printer, RefreshCw, Settings, ShieldCheck, SlidersHorizontal, Snowflake, Truck,
  Warehouse, Wind, Wrench,
};

export type IconName = keyof typeof icons;

export default function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const C = icons[name];
  return <C aria-hidden="true" strokeWidth={1.7} {...props} />;
}
