<script>
  import { createEventDispatcher } from 'svelte';
  const dispatch = createEventDispatcher();

  export let status = 'idle';    // 'idle' | 'success' | 'error' | 'loading'
  export let message = '';
  export let connected = false;
  export let isPPro = false;
</script>

<div class="statusbar" class:success={status === 'success'} class:error={status === 'error'} class:loading={status === 'loading'}>
  {#if status === 'loading'}
    <div class="spinner"></div>
  {/if}

  <span class="status-txt">
    {message || (connected ? 'Ready' : 'Not Connected')}
  </span>

  <div class="actions">
    {#if !isPPro}
    <button class="mini-action-btn" title="Remove expressions from selected"
            on:click={() => dispatch('removeExpr')}>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M18 6L6 18M6 6l12 12"></path>
      </svg>
      <span>Expr</span>
    </button>
    {/if}

    <button class="apply-btn" on:click={() => dispatch('apply')}>
      APPLY
    </button>
  </div>
</div>

<style>
  .statusbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 12px;
    background: #0a0a0a;
    border-top: 1px solid rgba(255,255,255,0.05);
    min-height: 44px;
    flex-shrink: 0;
  }
  .status-txt {
    font-size: 9px;
    color: #555;
    font-weight: 500;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-right: 10px;
  }
  .statusbar.success .status-txt { color: var(--success); }
  .statusbar.error .status-txt { color: var(--error); }
  .statusbar.loading .status-txt { color: var(--accent); }

  .actions {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .spinner {
    width: 10px; height: 10px;
    border: 2px solid rgba(59,130,246,0.1);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    margin-right: 6px;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  .apply-btn {
    background: var(--accent);
    color: #000;
    border: none;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    padding: 6px 16px;
    border-radius: 5px;
    cursor: pointer;
    transition: all 0.2s;
    font-family: inherit;
  }
  .apply-btn:hover { background: var(--accent-hover); transform: translateY(-1px); }
  .apply-btn:active { transform: translateY(0); scale: 0.96; }

  .mini-action-btn {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    color: #666;
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 9px;
    font-weight: 600;
    padding: 5px 8px;
    border-radius: 5px;
    cursor: pointer;
    transition: all 0.2s;
    font-family: inherit;
  }
  .mini-action-btn:hover {
    border-color: var(--error);
    color: var(--error);
    background: rgba(255,95,87,0.05);
  }
</style>
