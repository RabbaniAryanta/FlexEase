<script>
  import { activeModel, bezierParams, elasticParams, bounceParams, stepsParams, customParams, playhead } from '../stores.js';
  import { generatePreviewCurve } from '../utils.js';

  export let height = 240; // reduced height to allow more space for controls

  const padding = 30;
  const W = 340;

  $: model = $activeModel;
  $: bp = $bezierParams;
  $: ep = $elasticParams;
  $: bop = $bounceParams;
  $: sp = $stepsParams;
  $: cp = $customParams;

  $: params = model === 0 ? bp : model === 1 ? ep : model === 2 ? bop : model === 3 ? sp : cp;
  $: curve = generatePreviewCurve(model, params);
  $: innerW = W - padding * 2;
  $: innerH = height - padding * 2;

  function toSVG(x, y) {
    return {
      x: padding + x * innerW,
      y: padding + (1 - y) * innerH
    };
  }

  $: pathD = (() => {
    if (!curve || curve.length === 0) return '';
    const first = toSVG(curve[0].x, curve[0].y);
    let d = `M ${first.x} ${first.y}`;
    for (let i = 1; i < curve.length; i++) {
      const p = toSVG(curve[i].x, curve[i].y);
      d += ` L ${p.x} ${p.y}`;
    }
    return d;
  })();

  // Fill path for gradient (connects to y=0 line)
  $: pathFill = (() => {
    if (!curve || curve.length === 0) return '';
    let d = pathD;
    const endZero = toSVG(curve[curve.length - 1].x, 0);
    const originZero = toSVG(curve[0].x, 0);
    d += ` L ${endZero.x} ${endZero.y} L ${originZero.x} ${originZero.y} Z`;
    return d;
  })();

  let dragging = null;
  let dragCustomIndex = -1;
  let startVal = null;
  let startMouseY = 0;
  let startMouseX = 0;

  function startDrag(point, e, index = -1) {
    dragging = point;
    dragCustomIndex = index;
    
    // Store initial values for delta dragging for smoother feel
    startMouseX = e.clientX;
    startMouseY = e.clientY;

    if (point === 'ePeak') startVal = { a: ep.amplitude, f: ep.frequency };
    else if (point === 'eTrough') startVal = { d: ep.decay };
    else if (point === 'bPoint') startVal = { b: bop.bounces, s: bop.stiffness };

    window.addEventListener('mousemove', onDrag);
    window.addEventListener('mouseup', stopDrag);
    e.preventDefault();
    e.stopPropagation();
  }

  function onDrag(e) {
    if (!dragging) return;
    const svg = document.querySelector('.curve-svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    
    const scaleX = W / rect.width;
    const scaleY = height / rect.height;
    
    const rawX = (e.clientX - rect.left) * scaleX;
    const rawY = (e.clientY - rect.top) * scaleY;
    
    // Unclamped SVG relative coordinates (0 to 1)
    let x = (rawX - padding) / innerW;
    let y = 1 - (rawY - padding) / innerH;

    if (model === 0) { // Bezier - absolute position mapping
      x = Math.max(0, Math.min(1, x));
      // allow slight overshoot
      y = Math.max(-0.5, Math.min(1.5, y));
      
      bezierParams.update(p => {
        if (dragging === 'p1') return { ...p, p1x: x, p1y: y };
        if (dragging === 'p2') return { ...p, p2x: x, p2y: y };
        return p;
      });
    } else if (model === 1) { // Elastic - delta mapping for smoothness
      const deltaY = (startMouseY - e.clientY) * scaleY / innerH; // positive is up
      const deltaX = (e.clientX - startMouseX) * scaleX / innerW; // positive is right

      elasticParams.update(p => {
        let newAmp = p.amplitude;
        let newFreq = p.frequency;
        let newDecay = p.decay;

        if (dragging === 'ePeak') {
          // Amplitude maps to deltaY, Frequency to deltaX
          newAmp = Math.max(0, Math.min(5, startVal.a + deltaY * 2));
          newFreq = Math.max(1, Math.min(10, startVal.f - deltaX * 10));
        } else if (dragging === 'eTrough') {
          // Decay maps to deltaY (trough moves up = more decay)
          newDecay = Math.max(0, Math.min(20, startVal.d + deltaY * 15));
        }
        return { ...p, amplitude: newAmp, frequency: newFreq, decay: newDecay };
      });
    } else if (model === 2) { // Bounce
      const deltaY = (startMouseY - e.clientY) * scaleY / innerH; 
      const deltaX = (e.clientX - startMouseX) * scaleX / innerW; 

      bounceParams.update(p => {
        let newBounces = p.bounces;
        let newStiffness = p.stiffness;
        if (dragging === 'bPoint') {
          newBounces = Math.max(1, Math.min(10, Math.round(startVal.b - deltaX * 10)));
          newStiffness = Math.max(0.1, Math.min(0.99, startVal.s + deltaY));
        }
        return { ...p, bounces: newBounces, stiffness: newStiffness };
      });
    } else if (model === 4 && dragging === 'cPoint') {
      // Custom tab
      x = Math.max(0, Math.min(1, x));
      y = Math.max(0, Math.min(1, y));
      
      customParams.update(p => {
        let newPoints = [...p.points];
        // Only allow changing X if it's not the first or last point
        if (dragCustomIndex > 0 && dragCustomIndex < newPoints.length - 1) {
          // Constrain X between previous and next points
          const prevX = newPoints[dragCustomIndex - 1].x;
          const nextX = newPoints[dragCustomIndex + 1].x;
          newPoints[dragCustomIndex].x = Math.max(prevX + 0.01, Math.min(nextX - 0.01, x));
        }
        newPoints[dragCustomIndex].y = y;
        return { ...p, points: newPoints };
      });
    }
  }

  function stopDrag() {
    dragging = null;
    dragCustomIndex = -1;
    window.removeEventListener('mousemove', onDrag);
    window.removeEventListener('mouseup', stopDrag);
  }

  // Visual Nodes Mapping
  $: p1 = model === 0 ? toSVG(bp.p1x, bp.p1y) : null;
  $: p2 = model === 0 ? toSVG(bp.p2x, bp.p2y) : null;
  
  $: ePeakX = 1 / (2 * ep.frequency);
  $: ePeakY = 1 + ep.amplitude * Math.exp(-ep.decay * ePeakX);
  $: ePeak = model === 1 ? toSVG(ePeakX, ePeakY) : null;
  
  $: eTroughX = 1 / ep.frequency;
  $: eTroughY = 1 - ep.amplitude * Math.exp(-ep.decay * eTroughX);
  $: eTrough = model === 1 ? toSVG(eTroughX, eTroughY) : null;

  $: bPointX = 1 / (bop.bounces + 1);
  $: bPointY = bop.stiffness;
  $: bPoint = model === 2 ? toSVG(bPointX, bPointY) : null;

  $: origin = toSVG(0, 0);
  $: end = toSVG(1, 1);
  $: playheadX = $playhead !== null ? toSVG($playhead, 0).x : null;

  const gridLines = [0.25, 0.5, 0.75];
</script>

<div class="curve-section" style="height: {height}px;">
  <svg class="curve-svg" viewBox="0 0 {W} {height}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
    <defs>
      <linearGradient id="curveGrad" gradientUnits="userSpaceOnUse" x1="0" y1={padding} x2="0" y2={height - padding}>
        <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.0"/>
      </linearGradient>
    </defs>

    <!-- Grid -->
    {#each gridLines as g}
      <line x1={toSVG(g, 0).x} y1={padding} x2={toSVG(g, 0).x} y2={height - padding}
            stroke="rgba(255,255,255,0.03)" stroke-width="1" stroke-dasharray="2,2"/>
      <line x1={padding} y1={toSVG(0, g).y} x2={W - padding} y2={toSVG(0, g).y}
            stroke="rgba(255,255,255,0.03)" stroke-width="1" stroke-dasharray="2,2"/>
    {/each}

    <!-- Axis -->
    <line x1={padding} y1={toSVG(0,0).y} x2={W - padding} y2={toSVG(0,0).y}
          stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
    <line x1={padding} y1={padding} x2={padding} y2={height - padding}
          stroke="rgba(255,255,255,0.15)" stroke-width="1"/>

    <!-- Diagonal -->
    {#if model === 0 || model === 4}
      <line x1={origin.x} y1={origin.y} x2={end.x} y2={end.y}
            stroke="rgba(255,255,255,0.08)" stroke-width="1" stroke-dasharray="4,4"/>
    {/if}

    <!-- Curve Fill (Gradient applied to all) -->
    {#if model !== 3}
      <path d={pathFill} fill="url(#curveGrad)" />
    {/if}

    <!-- Curve Path -->
    <path d={pathD} fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- Handles based on model -->
    {#if model === 0 && p1 && p2}
      <!-- Bezier -->
      <line x1={toSVG(0, 1).x} y1={toSVG(0, 1).y} x2={p1.x} y2={p1.y} stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
      <line x1={toSVG(1, 0).x} y1={toSVG(1, 0).y} x2={p2.x} y2={p2.y} stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
      
      <!-- origin and end dots -->
      <circle cx={toSVG(0, 1).x} cy={toSVG(0, 1).y} r="4" fill="#10b981"/> 
      <circle cx={toSVG(1, 0).x} cy={toSVG(1, 0).y} r="4" fill="#f59e0b"/>

      <!-- svelte-ignore a11y-no-static-element-interactions -->
      <circle cx={p1.x} cy={p1.y} r="6" class="handle" fill="#3b82f6" stroke="#121212" stroke-width="2" on:mousedown={(e) => startDrag('p1', e)}/>
      <!-- svelte-ignore a11y-no-static-element-interactions -->
      <circle cx={p2.x} cy={p2.y} r="6" class="handle" fill="#3b82f6" stroke="#121212" stroke-width="2" on:mousedown={(e) => startDrag('p2', e)}/>
    
    {:else if model === 1 && ePeak && eTrough}
      <!-- Elastic -->
      <!-- svelte-ignore a11y-no-static-element-interactions -->
      <circle cx={ePeak.x} cy={ePeak.y} r="6" class="handle" fill="#10b981" stroke="#121212" stroke-width="2" on:mousedown={(e) => startDrag('ePeak', e)}/>
      <!-- svelte-ignore a11y-no-static-element-interactions -->
      <circle cx={eTrough.x} cy={eTrough.y} r="6" class="handle" fill="#ef4444" stroke="#121212" stroke-width="2" on:mousedown={(e) => startDrag('eTrough', e)}/>
    
    {:else if model === 2 && bPoint}
      <!-- Bounce -->
      <!-- svelte-ignore a11y-no-static-element-interactions -->
      <circle cx={bPoint.x} cy={bPoint.y} r="6" class="handle" fill="#10b981" stroke="#121212" stroke-width="2" on:mousedown={(e) => startDrag('bPoint', e)}/>
    
    {:else if model === 4}
      <!-- Custom Points -->
      {#each cp.points as pt, i}
        <!-- svelte-ignore a11y-no-static-element-interactions -->
        <circle cx={toSVG(pt.x, pt.y).x} cy={toSVG(pt.x, pt.y).y} r="5" class="handle" 
                fill={i === 0 || i === cp.points.length - 1 ? "#666" : "#f59e0b"} 
                stroke="#121212" stroke-width="2" 
                on:mousedown={(e) => startDrag('cPoint', e, i)}/>
      {/each}
    {/if}

    <!-- Playhead -->
    {#if playheadX !== null}
      <line x1={playheadX} y1={padding} x2={playheadX} y2={height - padding}
            stroke="#fff" stroke-width="1" opacity="0.4"/>
    {/if}
  </svg>
</div>

<style>
  .curve-section {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    overflow: hidden;
    background: var(--bg-secondary);
    position: relative;
    border-bottom: 1px solid rgba(255,255,255,0.05);
  }
  .curve-svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  .handle {
    cursor: grab;
    transition: r 0.15s, filter 0.15s;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));
  }
  .handle:hover {
    r: 8;
    filter: drop-shadow(0 0 6px var(--accent));
  }
  .handle:active {
    cursor: grabbing;
    r: 7;
  }
</style>
