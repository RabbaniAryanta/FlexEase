<script>
  import { activeModel, bezierParams, elasticParams, bounceParams, stepsParams, customParams, bakeMode } from '../stores.js';
  import { generateExpressionCode } from '../utils.js';

  $: params = getParams($activeModel);
  $: code = generateExpressionCode($activeModel, params);

  function getParams(model) {
    switch (model) {
      case 0: return $bezierParams;
      case 1: return $elasticParams;
      case 2: return $bounceParams;
      case 3: return $stepsParams;
      case 4: return $customParams;
      default: return $bezierParams;
    }
  }

  let copied = false;
  function copyCode() {
    navigator.clipboard.writeText(code).then(() => {
      copied = true;
      setTimeout(() => copied = false, 1500);
    });
  }
</script>

<div class="expression-view">
  <div class="expr-header">
    <label>Generated Expression</label>
    <button class="copy-btn" on:click={copyCode}>
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  </div>
  <pre class="code-block"><code>{code}</code></pre>
</div>

<style>
  .expression-view {
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
    min-height: 0;
  }
  .expr-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .copy-btn {
    padding: 3px 10px;
    font-size: 9px;
    font-weight: 600;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    color: #888;
    border-radius: 4px;
    cursor: pointer;
    font-family: inherit;
    transition: all 0.2s;
  }
  .copy-btn:hover {
    border-color: var(--accent);
    color: var(--accent);
  }
  .code-block {
    background: #0d0d0d;
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 6px;
    padding: 10px;
    font-family: var(--font-mono);
    font-size: 9px;
    color: #aaa;
    line-height: 1.6;
    overflow: auto;
    flex: 1;
    white-space: pre-wrap;
    word-break: break-all;
  }
</style>
