<script>
  import { activeModel, MODEL_NAMES } from '../stores.js';

  const icons = ['◆', '〰', '⌒', '▥', '✎'];
</script>

<div class="model-tabs">
  {#each MODEL_NAMES as name, i}
    <button
      class="tab-btn"
      class:active={$activeModel === i}
      on:click={() => $activeModel = i}
      title={name}
    >
      <span class="tab-icon">{icons[i]}</span>
      <span class="tab-label">{name}</span>
    </button>
  {/each}
</div>

<style>
  .model-tabs {
    display: flex;
    background: #080808;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    flex-shrink: 0;
  }
  .tab-btn {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 8px 4px 6px;
    background: none;
    border: none;
    color: #555;
    cursor: pointer;
    transition: all 0.2s;
    border-bottom: 2px solid transparent;
    font-family: inherit;
  }
  .tab-btn:hover {
    color: #aaa;
    background: rgba(255,255,255,0.02);
  }
  .tab-btn.active {
    color: var(--accent);
    border-bottom-color: var(--accent);
    background: var(--accent-transparent);
  }
  .tab-icon {
    font-size: 14px;
    line-height: 1;
  }
  .tab-label {
    font-size: 8px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
</style>
