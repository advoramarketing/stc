const PATHS = {
  play: "M7 4l13 8-13 8z",
  prev: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  close: "M6 6l12 12M18 6L6 18",
  plus: "M5 12h14M12 5v14",
  min: "M5 12h14",
  menu: "M4 8h16M4 16h16",
};
export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
