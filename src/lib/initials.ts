/**
 * Turn a name like "John Smith" into initials like "JS" for avatars.
 * Falls back to the email, then to "?".
 */
export function getInitials(
  name?: string | null,
  email?: string | null
): string {
  const source = name?.trim() || email?.trim() || "";
  if (!source) return "?";
  return source
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
