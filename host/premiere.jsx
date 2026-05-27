// ==============================================================================
// PREMIERE PRO FALLBACK LOGIC
// ==============================================================================
// Karena Premiere Pro tidak memiliki manipulasi kurva Bezier sekaya After Effects,
// kita melakukan fallback dengan mengubah tipe interpolasi keyframe menjadi Bezier (4)

function applyEasePPro() {
    try {
        var seq = app.project.activeSequence;
        if (!seq) return '{"error":"Tidak ada sequence aktif di Premiere Pro."}';

        var selection = seq.getSelection();
        if (selection.length === 0) return '{"error":"Tidak ada klip terpilih."}';

        var count = 0;
        for (var i = 0; i < selection.length; i++) {
            var clip = selection[i];
            var components = clip.components;
            if (!components) continue;

            for (var c = 0; c < components.numItems; c++) {
                var comp = components[c];
                var props = comp.properties;
                if (!props) continue;
                for (var p = 0; p < props.numItems; p++) {
                    var prop = props[p];
                    if (prop.isTimeVarying && prop.isTimeVarying()) {
                        var keys = prop.getKeys();
                        for (var k = 0; k < keys.length; k++) {
                            // Terapkan interpolasi Bezier dasar
                            // 0 = Linear, 4 = Bezier, 5 = Hold
                            prop.setTimeVariantInterpolationType(keys[k], 4);
                            count++;
                        }
                    }
                }
            }
        }
        if (count === 0) return '{"error":"Tidak ada keyframe pada klip yang terpilih."}';
        return '{"success":true,"keyframesModified":' + count + '}';
    } catch (e) {
        return '{"error":"' + e.toString().replace(/"/g, '\\"') + '"}';
    }
}

// Wrapper fungsi yang dipanggil oleh UI Svelte
function tcb(p) { return applyEasePPro(); }
function te(p) { return applyEasePPro(); }
function tb(p) { return applyEasePPro(); }
function ts(p) { return applyEasePPro(); }
function tcp(p) { return applyEasePPro(); }
function tr() { return '{"success":true,"modified":0}'; }
function tc() { return '[]'; }
function ping() {
    var seqName = app.project.activeSequence ? app.project.activeSequence.name : null;
    var nameStr = seqName ? '"' + seqName + '"' : 'null';
    return '{"status":"ok","aeVersion":"PPro ' + app.version + '","activeComp":' + nameStr + '}';
}
function getPlayheadInfo() {
    return '{"time":0,"range":null}';
}
