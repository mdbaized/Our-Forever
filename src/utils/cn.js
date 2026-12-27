/**
 * Lightweight conditional class name joiner.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
