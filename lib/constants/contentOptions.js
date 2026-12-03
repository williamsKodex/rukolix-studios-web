// Mirrors the admin Filament panel's option sets exactly (see
// MovieResource/SeriesResource/ReelsResource forms) so a distributor's
// upload never produces a maturity_rating/audio_quality value that
// doesn't match what admin itself considers valid.

export const MATURITY_RATINGS = [
  { group: "US – Movies (MPA)", options: ["G", "PG", "PG-13", "R", "NC-17", "NR"] },
  { group: "US – TV Ratings", options: ["TV-Y", "TV-Y7", "TV-G", "TV-PG", "TV-14", "TV-MA"] },
  { group: "UK – BBFC", options: ["U", "12", "12A", "15", "18"] },
  { group: "International / Streaming", options: ["ALL", "A", "E"] },
];

export const RESOLUTIONS = [
  { value: "SD", label: "SD" },
  { value: "HD", label: "HD" },
  { value: "FHD", label: "Full HD" },
  { value: "4K", label: "4K" },
];

export const AUDIO_QUALITIES = [
  { value: "Stereo", label: "Stereo" },
  { value: "Dolby", label: "Dolby" },
  { value: "Dolby Atmos", label: "Dolby Atmos" },
];
