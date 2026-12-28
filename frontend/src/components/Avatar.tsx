// White text on each of these has a contrast ratio of at least 4.5.
const COLORS = ["bg-[#0b5bd3]", "bg-[#0a7c93]", "bg-[#04756a]", "bg-[#4a55c8]", "bg-[#1b6fa8]", "bg-[#2f6f4f]"];

/** Initials on a color that stays the same for the same name. */
export default function Avatar({ name, className = "" }: { name: string; className?: string }) {
  const words = name.split(/\s+/).filter(Boolean);
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : ""].map((word) => word?.[0] ?? "").join("");
  const hash = [...name].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 0);
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-xl font-display font-semibold text-white uppercase ${COLORS[hash % COLORS.length]} ${className}`}
    >
      {initials}
    </span>
  );
}
