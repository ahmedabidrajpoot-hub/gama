export function shapeJoystickVector(dx, dy, maxPx, options = {}) {
  const safeMax = Math.max(24, Number.isFinite(maxPx) ? maxPx : 48);
  const deadzone = Math.max(0, Math.min(0.45, options.deadzone ?? 0.05));
  const curveMix = Math.max(0, Math.min(1, options.curveMix ?? 0.45));
  const power = Math.max(1, Math.min(2.5, options.power ?? 1.45));

  const safeDx = Number.isFinite(dx) ? dx : 0;
  const safeDy = Number.isFinite(dy) ? dy : 0;
  const dist = Math.hypot(safeDx, safeDy);

  if (dist <= 1e-6) {
    return {
      right: 0,
      fwd: 0,
      knobNormX: 0,
      knobNormY: 0,
      rawMag: 0,
      effMag: 0,
    };
  }

  const ux = safeDx / dist;
  const uy = safeDy / dist;
  const rawMag = Math.min(1, dist / safeMax);
  const knobNormX = ux * rawMag;
  const knobNormY = uy * rawMag;

  if (rawMag <= deadzone) {
    return {
      right: 0,
      fwd: 0,
      knobNormX,
      knobNormY,
      rawMag,
      effMag: 0,
    };
  }

  const t = Math.max(0, Math.min(1, (rawMag - deadzone) / (1 - deadzone)));
  const hermite = t * t * (3 - 2 * t);
  const curved = Math.pow(t, power);
  const effMag = curveMix * hermite + (1 - curveMix) * curved;

  return {
    right: ux * effMag,
    fwd: -uy * effMag,
    knobNormX,
    knobNormY,
    rawMag,
    effMag,
  };
}

export function stepDamped2D(curX, curY, targetX, targetY, dt, rate, snapEps = 1e-4) {
  const safeDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0));
  const safeRate = Math.max(0.1, Number.isFinite(rate) ? rate : 16);
  const alpha = 1 - Math.exp(-safeDt * safeRate);

  const nx = curX + (targetX - curX) * alpha;
  const ny = curY + (targetY - curY) * alpha;
  const rem = Math.hypot(targetX - nx, targetY - ny);

  if (rem <= snapEps) {
    return { x: targetX, y: targetY, settled: true };
  }
  return { x: nx, y: ny, settled: false };
}
