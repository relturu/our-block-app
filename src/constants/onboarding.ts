// Options shown during onboarding (and reused on Profile).

export const INTERESTS = [
  "Music", "Food", "Arts", "Outdoors", "Sports", "Volunteering", "Technology",
];

export const NEIGHBORHOODS = [
  "Oakland",
  "Shadyside",
  "Squirrel Hill",
  "Bloomfield",
  "Lawrenceville",
  "East Liberty",
  "Strip District",
  "Downtown",
  "North Shore",
  "South Side",
];

// Stored location is "<Neighborhood>, Pittsburgh" (see AppState.location).
export function toLocation(neighborhood: string): string {
  return `${neighborhood}, Pittsburgh`;
}

export function neighborhoodOf(location: string): string {
  return location.split(",")[0].trim();
}
