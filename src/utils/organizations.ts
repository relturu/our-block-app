export function getOrganizationId(name: string): string {
  return `organization:${name.trim().toLowerCase() || "current"}`;
}
