export function angelReaction(type, elapsed, reducedMotion = false) {
  const duration = type === 'complete' ? 3 : 1.8;
  const progress = Math.max(0, Math.min(1, elapsed / duration));
  const pulse = reducedMotion ? 0 : Math.sin(progress * Math.PI);
  return {
    lift: pulse * (type === 'minion' ? -0.06 : type === 'complete' ? 0.18 : 0.1),
    tilt: type === 'minion' ? Math.sin(progress * Math.PI * 8) * pulse * 0.1 : Math.sin(progress * Math.PI * 2) * pulse * 0.09,
    arms: pulse * (type === 'minion' ? -0.65 : type === 'complete' ? 2.3 : type === 'guardian' || type === 'guardian-protect' ? 1.8 : 1.1),
    pulse,
  };
}
