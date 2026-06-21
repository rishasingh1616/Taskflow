export default function Avatar({ name, color = '#314873', size = 28 }) {
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?';

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-display font-semibold text-white ring-2 ring-white"
      style={{ width: size, height: size, backgroundColor: color, fontSize: size * 0.38 }}
      title={name}
    >
      {initials}
    </div>
  );
}
