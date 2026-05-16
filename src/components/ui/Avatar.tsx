import { avatarTint, initials } from '@/utils/avatar';

interface Props {
  name: string;
  size?: number;
}

export function Avatar({ name, size = 32 }: Props) {
  const t = avatarTint(name);
  return (
    <div
      className="flex items-center justify-center rounded-full font-semibold shrink-0"
      style={{
        width: size,
        height: size,
        background: t.bg,
        color: t.fg,
        fontSize: size * 0.38,
      }}
    >
      {initials(name)}
    </div>
  );
}
