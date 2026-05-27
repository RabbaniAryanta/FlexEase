export function getCatmullRomPoint(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    (2 * p1.y) +
    (-p0.y + p2.y) * t +
    (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
    (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3
  );
}

export function generatePreviewCurve(model, params, steps = 100) {
  let pts = [];
  for (let i = 0; i <= steps; i++) {
    let t = i / steps;
    let y = 0;

    if (model === 0) {
      // Bezier
      const { p1x, p1y, p2x, p2y } = params;
      // approximate bezier Y at X=t
      let bt = t;
      for (let j = 0; j < 5; j++) {
        let cx = 3 * Math.pow(1 - bt, 2) * bt * p1x + 3 * (1 - bt) * Math.pow(bt, 2) * p2x + Math.pow(bt, 3);
        bt -= (cx - t) / 2; // rough Newton step
      }
      bt = Math.max(0, Math.min(1, bt));
      y = 3 * Math.pow(1 - bt, 2) * bt * p1y + 3 * (1 - bt) * Math.pow(bt, 2) * p2y + Math.pow(bt, 3);
    } 
    else if (model === 1) {
      // Elastic
      const { amplitude, frequency, decay } = params;
      if (t === 0) y = 0;
      else if (t === 1) y = 1;
      else y = 1 - amplitude * Math.exp(-decay * t) * Math.cos(frequency * Math.PI * 2 * t);
    } 
    else if (model === 2) {
      // Bounce
      const { bounces, stiffness } = params;
      let b = Math.round(bounces);
      let s = stiffness;
      let cycle = Math.PI * 2 * b * Math.pow(t, 1.2); 
      let damp = Math.pow(s, t * 10);
      if (t === 1) y = 1;
      else y = 1 - Math.abs(Math.cos(cycle)) * damp * (1 - t);
    } 
    else if (model === 3) {
      // Steps
      const { steps: numSteps } = params;
      y = Math.floor(t * numSteps) / numSteps;
    } 
    else if (model === 4) {
      // Custom (Catmull-Rom spline)
      const points = params.points;
      if (!points || points.length === 0) continue;
      
      let idx = 0;
      for (let j = 0; j < points.length - 1; j++) {
        if (t >= points[j].x && t <= points[j].x + 0.0001) {
          idx = j;
          break;
        }
      }
      
      const p1 = points[idx];
      const p2 = points[idx + 1] || points[points.length - 1];
      
      const p0 = points[idx - 1] || p1;
      const p3 = points[idx + 2] || p2;
      
      const tNorm = (t - p1.x) / Math.max(0.0001, (p2.x - p1.x));
      y = getCatmullRomPoint(p0, p1, p2, p3, tNorm);
    }
    
    pts.push({ x: t, y });
  }
  return pts;
}

export function generateExpressionCode(model, params) {
  // Simplistic representation for Svelte preview
  return `// FlexEase Expression\n// (Preview only)`;
}
