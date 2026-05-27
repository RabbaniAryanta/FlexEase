/**
 * FlexEase Bridge — CSInterface wrapper for communicating with ExtendScript
 * NO Supabase. NO trial. NO telemetry. 100% offline.
 */

let _cs = null;

function getCS() {
  if (!_cs) {
    if (typeof CSInterface !== 'undefined') {
      _cs = new CSInterface();
    }
  }
  return _cs;
}

/**
 * Evaluate an ExtendScript function by name.
 * JSX functions expect a single JSON string argument wrapped in single quotes.
 */
function evalScript(fnName, arg) {
  return new Promise((resolve, reject) => {
    const cs = getCS();
    if (!cs) {
      reject(new Error('CSInterface not available'));
      return;
    }

    let script;
    if (arg !== undefined) {
      const jsonStr = JSON.stringify(arg);
      // Escape for embedding inside single-quoted ExtendScript string
      const escaped = jsonStr
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r');
      script = fnName + "('" + escaped + "')";
    } else {
      script = fnName + '()';
    }

    console.log('[FlexEase] evalScript:', script.substring(0, 120));

    cs.evalScript(script, (result) => {
      console.log('[FlexEase] result:', result ? result.substring(0, 200) : result);

      if (result === 'EvalScript error.') {
        reject(new Error('Function "' + fnName + '" not found in ExtendScript. Restart panel.'));
        return;
      }

      if (!result || result === 'undefined' || result === 'null') {
        // Some functions legitimately return nothing
        resolve({ success: true });
        return;
      }

      try {
        const parsed = JSON.parse(result);
        if (parsed && parsed.error) {
          reject(new Error(parsed.error));
        } else {
          resolve(parsed);
        }
      } catch {
        // Result is plain string, not JSON
        resolve(result);
      }
    });
  });
}

let _hostApp = 'AEFT'; // default

/** Ping After Effects to check connection */
export async function ping() {
  const result = await evalScript('ping');
  if (result && result.host) {
    _hostApp = result.host;
  }
  return result;
}

export function getHostApp() {
  return _hostApp;
}

/** Apply easing curve to selected keyframes */
export async function applyEasing(model, params, bakeMode = 'bake') {
  switch (model) {
    case 0: return evalScript('tcb', params);
    case 1: return evalScript('te', params);
    case 2: return evalScript('tb', params);
    case 3: return evalScript('ts', params);
    case 4: return evalScript('tcp', { ...params, mode: bakeMode });
    default: throw new Error('Unknown model: ' + model);
  }
}

/** Remove expressions from selected properties */
export async function removeExpressions() {
  return evalScript('tr');
}

/** Get playhead info */
export async function getPlayheadInfo() {
  return evalScript('getPlayheadInfo');
}

/** Get application ID (AEFT or PPRO) */
export function getAppId() {
  const cs = getCS();
  return cs ? cs.getApplicationID() : null;
}
