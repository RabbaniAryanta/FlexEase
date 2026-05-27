<script>
  import { onMount } from 'svelte';
  import { activeModel, activeView, bezierParams, elasticParams, bounceParams, stepsParams, customParams, bakeMode, Model, isPlaying, playhead } from './stores.js';
  import { ping, applyEasing, removeExpressions, getPlayheadInfo } from './bridge.js';

  import ModelTabs from './components/ModelTabs.svelte';
  import CurveCanvas from './components/CurveCanvas.svelte';
  import BezierControls from './components/BezierControls.svelte';
  import ElasticControls from './components/ElasticControls.svelte';
  import BounceControls from './components/BounceControls.svelte';
  import StepsControls from './components/StepsControls.svelte';
  import CustomControls from './components/CustomControls.svelte';
  import ExpressionView from './components/ExpressionView.svelte';
  import StatusBar from './components/StatusBar.svelte';

  let connected = false;
  let statusMsg = '';
  let statusType = 'idle';
  let statusTimer;
  let shell;
  let curveHeight = 240;
  let isDraggingDivider = false;
  let isLandscape = false;

  let isPPro = false;

  function setStatus(msg, type = 'success', duration = 2500) {
    statusMsg = msg;
    statusType = type;
    clearTimeout(statusTimer);
    if (duration > 0) {
      statusTimer = setTimeout(() => {
        statusMsg = '';
        statusType = 'idle';
      }, duration);
    }
  }

  // Landscape detection
  function checkLayout() {
    if (shell) {
      isLandscape = shell.clientWidth > 480;
    }
  }

  onMount(async () => {
    checkLayout();
    const resizeObs = new ResizeObserver(checkLayout);
    resizeObs.observe(shell);

    // Prevent right-click context menu
    window.addEventListener('contextmenu', (e) => e.preventDefault());

    // Prevent panel from stealing AE timeline focus
    window.addEventListener('mousedown', (e) => {
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'SELECT') {
        e.preventDefault();
      }
    }, true);

    // Connect to AE
    try {
      const res = await ping();
      connected = true;
      if (res.host === 'PPRO') {
        isPPro = true;
        $bakeMode = 'bake'; // Force bake mode
      }
      if (res.activeComp) {
        setStatus(`Connected to "${res.activeComp}"`, 'success', 3000);
      }
    } catch {
      connected = false;
      setStatus('Not connected to Host App', 'error', 0);
    }

    return () => {
      resizeObs.disconnect();
    };
  });

  // Apply handler
  async function handleApply() {
    setStatus('Applying curve...', 'loading', 0);
    try {
      let params;
      switch ($activeModel) {
        case Model.BEZIER:  params = $bezierParams; break;
        case Model.ELASTIC: params = $elasticParams; break;
        case Model.BOUNCE:  params = $bounceParams; break;
        case Model.STEPS:   params = $stepsParams; break;
        case Model.CUSTOM:  params = { ...$customParams, mode: $bakeMode }; break;
      }
      const result = await applyEasing($activeModel, params, $bakeMode);
      const count = result.keyframesModified || result.keyframesCreated || 0;
      setStatus(`Successfully applied to ${count} keyframes`, 'success');
    } catch (e) {
      setStatus('Error: ' + e.message, 'error', 5000);
    }
  }

  // Remove expression handler
  async function handleRemoveExpr() {
    try {
      const result = await removeExpressions();
      setStatus(`Expression removed from ${result.modified} properties`, 'success');
    } catch (e) {
      setStatus('Failed: ' + e.message, 'error');
    }
  }

  // Divider drag for resizing curve
  function startDividerDrag() {
    isDraggingDivider = true;
    window.addEventListener('mousemove', onDividerDrag);
    window.addEventListener('mouseup', stopDividerDrag);
  }
  function onDividerDrag(e) {
    if (!isDraggingDivider || !shell) return;
    const rect = shell.getBoundingClientRect();
    const y = e.clientY - rect.top - 32; // offset for tabs
    curveHeight = Math.max(150, Math.min(y, rect.height - 150));
  }
  function stopDividerDrag() {
    isDraggingDivider = false;
    window.removeEventListener('mousemove', onDividerDrag);
    window.removeEventListener('mouseup', stopDividerDrag);
  }

  // View tabs
  $: viewTabs = isPPro ? ['curve'] : ['curve', 'expression'];
</script>

<div class="shell" bind:this={shell}>
  <ModelTabs />

  <!-- View sub-tabs -->
  {#if !isPPro}
  <div class="view-tabs">
    {#each viewTabs as vt}
      <button class="view-tab" class:active={$activeView === vt}
              on:click={() => $activeView = vt}>
        {vt === 'curve' ? '⬡ Curve' : '{ } Expression'}
      </button>
    {/each}
  </div>
  {/if}

  <div class="main-content" class:landscape={isLandscape}>
    {#if $activeView === 'curve'}
      <!-- Curve canvas -->
      <CurveCanvas height={curveHeight} />

      <!-- Resizable divider -->
      <div class="section-divider" class:active={isDraggingDivider}
           on:mousedown={startDividerDrag}
           role="slider" aria-orientation="vertical"
           aria-label="Resize curve height"
           aria-valuenow={curveHeight} aria-valuemin="150" aria-valuemax="600"
           tabindex="0">
        <div class="line"></div>
      </div>

      <!-- Controls per model -->
      <div class="scroll-flow">
        {#if $activeModel === Model.BEZIER}
          <BezierControls {isPPro} />
        {:else if $activeModel === Model.ELASTIC}
          <ElasticControls />
        {:else if $activeModel === Model.BOUNCE}
          <BounceControls />
        {:else if $activeModel === Model.STEPS}
          <StepsControls />
        {:else if $activeModel === Model.CUSTOM}
          <CustomControls />
        {/if}
      </div>
    {:else}
      <ExpressionView />
    {/if}
  </div>

  <StatusBar
    status={statusType}
    message={statusMsg}
    {connected}
    {isPPro}
    on:apply={handleApply}
    on:removeExpr={handleRemoveExpr}
  />
</div>

<style>
  .shell {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--bg-primary);
    overflow: hidden;
  }
  .view-tabs {
    display: flex;
    background: #0c0c0c;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    padding: 0 8px;
    flex-shrink: 0;
  }
  .view-tab {
    padding: 6px 12px;
    font-size: 9px;
    font-weight: 600;
    background: none;
    border: none;
    border-bottom: 2px solid transparent;
    color: #444;
    cursor: pointer;
    transition: all 0.2s;
    font-family: inherit;
  }
  .view-tab:hover { color: #888; }
  .view-tab.active {
    color: var(--accent);
    border-bottom-color: var(--accent);
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-height: 0;
  }
  .main-content.landscape {
    flex-direction: row;
    align-items: stretch;
  }

  .scroll-flow {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
  }
  /* Removed display: none on scrollbar to make it discoverable */

  /* Section divider */
  .section-divider {
    height: 10px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: row-resize;
    background: #080808;
    border-top: 1px solid rgba(255,255,255,0.03);
    border-bottom: 1px solid rgba(255,255,255,0.03);
    z-index: 20;
    transition: background 0.2s;
    flex-shrink: 0;
  }
  .section-divider:hover, .section-divider.active {
    background: #111;
  }
  .section-divider .line {
    width: 32px;
    height: 2px;
    background: rgba(255,255,255,0.1);
    border-radius: 1px;
    transition: background 0.2s, width 0.2s;
  }
  .section-divider:hover .line, .section-divider.active .line {
    background: var(--accent);
    width: 48px;
  }
</style>
