// Authoring parameters shared by geometry, sound and deterministic checks.
export const WILDLIFE = [
  {
    name: "roe-doe",
    species: "deer",
    x: -8.65,
    z: -0.25,
    yaw: 1.35,
    rate: 0.87,
    period: 19.7,
    phase: 0,
  },
  {
    name: "red-fox",
    species: "fox",
    x: 8.55,
    z: -1,
    yaw: -1.15,
    rate: 0.71,
    period: 24.3,
    phase: 7.2,
  },
];

export function browsingWeight(seconds, winter, actor) {
  const phase = (seconds + actor.phase) / actor.period;
  const wave = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
  return (
    (actor.species === "deer" ? 0.82 : 0.72) * wave ** 2 * (1 - 0.35 * winter)
  );
}
