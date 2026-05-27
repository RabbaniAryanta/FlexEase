<script>
  import { bounceParams } from '../stores.js';
</script>

<div class="controls">
  <!-- Bounces -->
  <div class="slider-row">
    <div class="icon" title="Bounces">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 22v-6a4 4 0 0 1 8 0v6"></path>
        <path d="M12 22v-4a2 2 0 0 1 4 0v4"></path>
        <path d="M16 22v-2a1 1 0 0 1 2 0v2"></path>
      </svg>
    </div>
    <input type="range" min="1" max="10" step="1" bind:value={$bounceParams.bounces} />
    <span class="val">{$bounceParams.bounces}</span>
  </div>

  <!-- Stiffness -->
  <div class="slider-row">
    <div class="icon" title="Stiffness">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2v20"></path>
        <path d="M8 6h8"></path>
        <path d="M6 12h12"></path>
        <path d="M8 18h8"></path>
      </svg>
    </div>
    <input type="range" min="0.1" max="0.99" step="0.01" bind:value={$bounceParams.stiffness} />
    <span class="val">{$bounceParams.stiffness.toFixed(2)}</span>
  </div>

  <div class="checkbox-row">
    <label class="check-label">
      <input type="checkbox" bind:checked={$bounceParams.isMirrored} />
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
