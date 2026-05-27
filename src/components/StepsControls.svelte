<script>
  import { stepsParams } from '../stores.js';
</script>

<div class="controls">
  <div class="slider-group">
    <div class="slider-header">
      <label>Steps</label>
      <span class="slider-value">{$stepsParams.count}</span>
    </div>
    <input type="range" min="2" max="20" step="1" bind:value={$stepsParams.count} />
  </div>

  <div class="select-group">
    <label>Position</label>
    <select bind:value={$stepsParams.position}>
      <option value="end">End</option>
      <option value="start">Start</option>
      <option value="both">Both</option>
    </select>
  </div>

  <label class="checkbox-row">
    <input type="checkbox" bind:checked={$stepsParams.isMirrored} />
    Mirror
  </label>
</div>

<style>
  .controls { padding: 10px 12px; display: flex; flex-direction: column; gap: 10px; }
  .slider-group { display: flex; flex-direction: column; gap: 4px; }
  .slider-header { display: flex; justify-content: space-between; align-items: center; }
  .slider-value { font-family: var(--font-mono); font-size: 10px; color: var(--accent); font-weight: 600; }
  .select-group { display: flex; flex-direction: column; gap: 3px; }
</style>
