type IconName =
  | "pin"
  | "arrow"
  | "search"
  | "building"
  | "map"
  | "list"
  | "check"
  | "compass"
  | "info"
  | "filter";
const paths: Record<IconName, string> = {
  pin: "M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  search: "M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  building:
    "M4 21V5l8-3v19 M12 8h8v13 M2 21h20 M7 7h2 M7 11h2 M7 15h2 M15 11h2 M15 15h2",
  map: "m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z M9 3v15 M15 6v15",
  list: "M9 6h12 M9 12h12 M9 18h12 M3 6h1 M3 12h1 M3 18h1",
  check: "m5 12 4 4L19 6",
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z m-6-4-3 5-5 3 3-5 5-3Z",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M12 11v6 M12 7h.01",
  filter: "M4 7h16 M7 12h10 M10 17h4",
};
export function ExploreIcon({
  name,
  className = "",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
