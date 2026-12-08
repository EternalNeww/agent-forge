import { initials } from "@/lib/format";

export function UserAvatar({
  url,
  username,
  className = "size-7 text-[10px]",
}: {
  url?: string | null;
  username: string;
  className?: string;
}) {
  if (url) {
    return (
      // GitHub avatars are remote and already sized by the class.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt="" className={`rounded-full object-cover ${className}`} />
    );
  }
  return (
    <span
      className={`flex items-center justify-center rounded-full border border-[var(--border-primary)] font-mono text-ink ${className}`}
    >
      {initials(username)}
    </span>
  );
}
