<script>
  import { elasticParams } from '../stores.js';
</script>

<div class="controls">
  <!-- Amplitude -->
  <div class="slider-row">
    <div class="icon" title="Amplitude">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 12h3l2-6 4 12 4-12 2 6h3"></path>
      </svg>
    </div>
    <input type="range" min="0" max="5" step="0.01" bind:value={$elasticParams.amplitude} />
    <span class="val">{$elasticParams.amplitude.toFixed(2)}</span>
  </div>

  <!-- Frequency -->
  <div class="slider-row">
    <div class="icon" title="Frequency">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 12h4l3-9 5 18 3-9h5"></path>
      </svg>
    </div>
    <input type="range" min="1" max="10" step="0.1" bind:value={$elasticParams.frequency} />
    <span class="val">{$elasticParams.frequency.toFixed(1)}</span>
  </div>

  <!-- Decay -->
  <div class="slider-row">
    <div class="icon" title="Decay">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
      </svg>
    </div>
    <input type="range" min="0" max="20" step="0.1" bind:value={$elasticParams.decay} />
    <span class="val">{$elasticParams.decay.toFixed(1)}</span>
  </div>

  <div class="checkbox-row">
    <label class="check-label">
      <input type="checkbox" bind:checked={$elasticParams.isMirrored} />
      <span>MIRROR</span>
    </label>
  </div>
</div>

<style>
  .controls {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    background: var(--bg-primary);
  }
  .slider-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .icon {
    width: 20px;
    color: var(--text-muted);
    display: flex;
    justify-content: center;
  }
  input[type="range"] {
    flex: 1;
  }
  .val {
    width: 32px;
    text-align: right;
    font-family: var(--font-mono);
    color: var(--accent);
    font-size: 11px;
    font-weight: bold;
  }
  .checkbox-row {
    margin-top: 8px;
  }
  .check-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 10px;
    font-weight: 700;
    color: var(--text-muted);
    cursor: pointer;
    letter-spacing: 0.5px;
  }
  .check-label:hover span {
    color: var(--text-main);
  }
</style>
