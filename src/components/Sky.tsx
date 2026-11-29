export function Sky() {
  const stars = Array.from({ length: 54 }, (_, index) => {
    const left = (index * 37 + 11) % 100;
    const top = (index * 53 + 7) % 100;
    const size = index % 7 === 0 ? 3 : index % 3 === 0 ? 2 : 1;
    const delay = (index % 11) * 0.7;
    return { left, top, size, delay };
  });

  return (
    <div className="sky" aria-hidden="true">
      {stars.map((star, index) => (
        <span
          key={index}
          className="sky-star"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
            animationDelay: `${star.delay}s`
          }}
        />
      ))}
      <span className="sky-orbit sky-orbit-a" />
      <span className="sky-orbit sky-orbit-b" />
      <span className="sky-glow" />
    </div>
  );
}
