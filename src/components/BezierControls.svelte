<script>
  import { bezierParams } from '../stores.js';
  import { generatePreviewCurve } from '../utils.js';

  export let isPPro = false;

  const PRESETS = [
    { name: 'Linear',     p1x: 0,    p1y: 0,    p2x: 1,    p2y: 1    },
    { name: 'Ease',       p1x: 0.25, p1y: 0.1,  p2x: 0.25, p2y: 1    },
    { name: 'Ease In',    p1x: 0.42, p1y: 0,    p2x: 1,    p2y: 1    },
    { name: 'Ease Out',   p1x: 0,    p1y: 0,    p2x: 0.58, p2y: 1    },
    { name: 'Ease InOut', p1x: 0.42, p1y: 0,    p2x: 0.58, p2y: 1    },
    { name: 'Sharp In',   p1x: 0.55, p1y: 0,    p2x: 0.68, p2y: 0.53 },
    { name: 'Sharp Out',  p1x: 0.33, p1y: 1,    p2x: 0.68, p2y: 1    },
    { name: 'Overshoot',  p1x: 0.34, p1y: 1.56, p2x: 0.64, p2y: 1    },
  ];

  function getMiniPath(p1x, p1y, p2x, p2y) {
    const pts = generatePreviewCurve(0, {p1x, p1y, p2x, p2y});
    if (!pts.length) return '';
    
    // map to 24x24 box
    let d = `M 2 22`;
    for(let i=1; i<pts.length; i++) {
      let x = 2 + pts[i].x * 20;
      let y = 22 - pts[i].y * 20; // 22 is bottom, 2 is top
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d;
  }
</script>

<div class="controls">
  <!-- Mode toggle -->
  <div class="option-row" style={isPPro ? "justify-content: flex-end;" : ""}>
    {#if !isPPro}
    <div class="mode-toggle">
      <button class:active={$bezierParams.mode === 'simple'}
              on:click={() => bezierParams.update(p => ({...p, mode: 'simple'}))}>
        Simple
      </button>
      <button class:active={$bezierParams.mode === 'smart'}
              on:click={() => bezierParams.update(p => ({...p, mode: 'smart'}))}>
        Smart Bake
      </button>
    </div>
    {/if}
    <label class="check-label">
      <input type="checkbox" bind:checked={$bezierParams.isMirrored} />
      <span>MIRROR</span>
    </label>
  </div>

  <!-- Presets Grid -->
  <div class="presets-area">
    <div class="preset-header">PRESETS</div>
    <div class="preset-grid">
      {#each PRESETS as preset}
        <button class="preset-card"
                on:click={() => bezierParams.update(p => ({...p, p1x: preset.p1x, p1y: preset.p1y, p2x: preset.p2x, p2y: preset.p2y}))}>
          <svg width="28" height="28" viewBox="0 0 28 28">
            <!-- bg grid lines -->
            <line x1="2" y1="22" x2="26" y2="22" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
            <line x1="2" y1="2" x2="2" y2="22" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
            <!-- curve -->
            <path d={getMiniPath(preset.p1x, preset.p1y, preset.p2x, preset.p2y)} 
                  fill="none" stroke="var(--accent)" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <span class="preset-name">{preset.name}</span>
        </button>
      {/each}
    </div>
  </div>

  <!-- Coordinate inputs -->
  <div class="coord-row">
    <div class="coord-group">
      <label>P1 X</label>
      <input type="number" min="0" max="1" step="0.01" bind:value={$bezierParams.p1x} />
    </div>
    <div class="coord-group">
      <label>P1 Y</label>
      <input type="number" step="0.01" bind:value={$bezierParams.p1y} />
    </div>
    <div class="coord-group">
      <label>P2 X</label>
      <input type="number" min="0" max="1" step="0.01" bind:value={$bezierParams.p2x} />
    </div>
    <div class="coord-group">
      <label>P2 Y</label>
      <input type="number" step="0.01" bind:value={$bezierParams.p2y} />
    </div>
  </div>
</div>

<style>
  .controls {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  
  .option-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .mode-toggle {
    display: flex;
    gap: 4px;
    background: rgba(255,255,255,0.03);
    border-radius: 6px;
    padding: 3px;
    border: 1px solid rgba(255,255,255,0.05);
  }
  .mode-toggle button {
    padding: 6px 12px;
    font-size: 10px;
    font-weight: 600;
    border: none;
    background: transparent;
    color: var(--text-muted);
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s;
    font-family: inherit;
  }
  .mode-toggle button.active {
    background: var(--accent);
    color: #121212;
  }
  .check-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 10px;
    font-weight: 700;
    color: var(--text-muted);
    cursor: pointer;
  }

  /* Preset Grid */
  .presets-area {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .preset-header {
    font-size: 10px;
    font-weight: 700;
    color: var(--text-muted);
    letter-spacing: 1px;
  }
  .preset-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  .preset-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 8px;
    padding: 8px 4px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .preset-card:hover {
    background: rgba(255,255,255,0.06);
    border-color: var(--accent);
    transform: translateY(-2px);
  }
  .preset-card svg {
    opacity: 0.8;
  }
  .preset-card:hover svg {
    opacity: 1;
  }
  .preset-name {
    font-size: 9px;
    color: var(--text-muted);
    font-weight: 600;
  }
  .preset-card:hover .preset-name {
    color: var(--accent);
  }

  /* Coordinate inputs */
  .coord-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-top: 4px;
  }
  .coord-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .coord-group label {
    font-size: 9px;
    color: var(--text-muted);
    font-weight: 600;
  }
</style>
