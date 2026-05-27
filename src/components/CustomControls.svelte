<script>
  import { customParams } from '../stores.js';

  function addPoint() {
    customParams.update(p => {
      const pts = [...p.points];
      // Insert midpoint between last two points
      const last = pts[pts.length - 1];
      const prev = pts[pts.length - 2];
      const newPt = { x: (prev.x + last.x) / 2, y: (prev.y + last.y) / 2 };
      pts.splice(pts.length - 1, 0, newPt);
      // Sort by x
      pts.sort((a, b) => a.x - b.x);
      return { ...p, points: pts };
    });
  }

  function removePoint(idx) {
    customParams.update(p => {
      if (p.points.length <= 2) return p;
      // Don't remove first or last
      if (idx === 0 || idx === p.points.length - 1) return p;
      const pts = [...p.points];
      pts.splice(idx, 1);
      return { ...p, points: pts };
    });
  }

  function updatePoint(idx, field, val) {
    customParams.update(p => {
      const pts = [...p.points];
      pts[idx] = { ...pts[idx], [field]: parseFloat(val) || 0 };
      return { ...p, points: pts };
    });
  }
</script>

<div class="controls">
  <div class="points-header">
    <label>Anchor Points</label>
    <button class="add-btn" on:click={addPoint}>+ Add</button>
  </div>

  <div class="points-list">
    {#each $customParams.points as point, i}
      <div class="point-row">
        <span class="point-idx">{i}</span>
        <input type="number" min="0" max="1" step="0.01" value={point.x}
               on:change={(e) => updatePoint(i, 'x', e.target.value)}
               disabled={i === 0 || i === $customParams.points.length - 1} />
        <input type="number" min="0" max="1" step="0.01" value={point.y}
               on:change={(e) => updatePoint(i, 'y', e.target.value)} />
        {#if i > 0 && i < $customParams.points.length - 1}
          <button class="remove-btn" on:click={() => removePoint(i)}>×</button>
        {:else}
          <div style="width:20px"></div>
        {/if}
      </div>
    {/each}
  </div>

  <label class="checkbox-row">
    <input type="checkbox" bind:checked={$customParams.isMirrored} />
    Mirror
  </label>
</div>

<style>
  .controls { padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }
  .points-header { display: flex; justify-content: space-between; align-items: center; }
  .add-btn {
    padding: 3px 8px; font-size: 9px; font-weight: 600;
    background: var(--accent-dim); border: 1px solid var(--accent);
    color: var(--accent); border-radius: 4px; cursor: pointer;
    font-family: inherit; transition: all 0.2s;
  }
  .add-btn:hover { background: var(--accent); color: #000; }
  .points-list { display: flex; flex-direction: column; gap: 3px; max-height: 150px; overflow-y: auto; }
  .point-row {
    display: flex; align-items: center; gap: 4px;
  }
  .point-idx {
    width: 14px; text-align: center;
    font-size: 8px; color: #444; font-weight: 600;
  }
  .point-row input { width: 60px; }
  .remove-btn {
    width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;
    background: none; border: 1px solid rgba(255,255,255,0.06);
    color: var(--error); font-size: 14px; border-radius: 3px;
    cursor: pointer; transition: all 0.2s; font-family: inherit;
  }
  .remove-btn:hover { background: rgba(255,95,87,0.1); border-color: var(--error); }
</style>
