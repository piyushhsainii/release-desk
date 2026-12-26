export const stages = [
  "Draft",
  "In review",
  "Scheduled",
  "Released",
  "Needs attention",
];
export const formats = ["Single", "Short film", "EP", "Album"];
export type Release = {
  id: string;
  name: string;
  artist: string;
  format: string;
  date: string;
  stage: string;
  cover: number;
  media: string;
};
export function day(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function pretty(date: string) {
  return new Date(date + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export function seed() {
  const titles = [
    "Last Train Home",
    "Beyond Silence",
    "Velvet Nights",
    "After Midnight",
    "The Long Way",
    "Mono",
    "Evergreen",
    "Weightless",
    "Solar Drift",
  ];
  const artists = [
    "Mira Vale",
    "Studio Originals",
    "Elias Kern",
    "Nova Lane",
    "Atlas Pictures",
    "Jules Ford",
    "North Films",
    "Sol Rivers",
    "Orion",
  ];
  const types = [0, 1, 2, 0, 1, 3, 1, 0, 2];
  return titles.map((name, i) => ({
    id: String(i),
    name,
    artist: artists[i],
    format: formats[types[i]],
    cover: i,
    date: day([2, 4, 8, 11, 13, 19, -2, -7, -12][i]),
    stage: stages[[2, 1, 2, 1, 0, 0, 3, 3, 3][i]],
    media: i === 0 ? "/preview.mp3" : "",
  }));
}
