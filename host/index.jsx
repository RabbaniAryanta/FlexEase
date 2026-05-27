// ==============================================================================
// JSON POLYFILL (For older AE versions that lack native JSON)
// ==============================================================================
if (typeof JSON !== "object") {
    JSON = {};
}
(function () {
    "use strict";
    var cx = /[\u0000\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g,
        escapable = /[\\\"\x00-\x1f\x7f-\x9f\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g,
        gap, indent, meta = { "\b": "\\b", "\t": "\\t", "\n": "\\n", "\f": "\\f", "\r": "\\r", '"': '\\"', "\\": "\\\\" }, rep;
    function quote(string) {
        escapable.lastIndex = 0;
        return escapable.test(string) ? '"' + string.replace(escapable, function (a) {
            var c = meta[a];
            return typeof c === "string" ? c : "\\u" + ("0000" + a.charCodeAt(0).toString(16)).slice(-4);
        }) + '"' : '"' + string + '"';
    }
    function str(key, holder) {
        var i, k, v, length, mind = gap, partial, value = holder[key];
        if (value && typeof value === "object" && typeof value.toJSON === "function") {
            value = value.toJSON(key);
        }
        if (typeof rep === "function") {
            value = rep.call(holder, key, value);
        }
        switch (typeof value) {
            case "string": return quote(value);
            case "number": return isFinite(value) ? String(value) : "null";
            case "boolean":
            case "null": return String(value);
            case "object":
                if (!value) return "null";
                gap += indent;
                partial = [];
                if (Object.prototype.toString.apply(value) === "[object Array]") {
                    length = value.length;
                    for (i = 0; i < length; i += 1) {
                        partial[i] = str(i, value) || "null";
                    }
                    v = partial.length === 0 ? "[]" : gap ? "[\n" + gap + partial.join(",\n" + gap) + "\n" + mind + "]" : "[" + partial.join(",") + "]";
                    gap = mind;
                    return v;
                }
                if (rep && typeof rep === "object") {
                    length = rep.length;
                    for (i = 0; i < length; i += 1) {
                        if (typeof rep[i] === "string") {
                            k = rep[i];
                            v = str(k, value);
                            if (v) partial.push(quote(k) + (gap ? ": " : ":") + v);
                        }
                    }
                } else {
                    for (k in value) {
                        if (Object.prototype.hasOwnProperty.call(value, k)) {
                            v = str(k, value);
                            if (v) partial.push(quote(k) + (gap ? ": " : ":") + v);
                        }
                    }
                }
                v = partial.length === 0 ? "{}" : gap ? "{\n" + gap + partial.join(",\n" + gap) + "\n" + mind + "}" : "{" + partial.join(",") + "}";
                gap = mind;
                return v;
        }
    }
    if (typeof JSON.stringify !== "function") {
        JSON.stringify = function (value, replacer, space) {
            var i; gap = ""; indent = "";
            if (typeof space === "number") {
                for (i = 0; i < space; i += 1) indent += " ";
            } else if (typeof space === "string") {
                indent = space;
            }
            rep = replacer;
            if (replacer && typeof replacer !== "function" && (typeof replacer !== "object" || typeof replacer.length !== "number")) {
                throw new Error("JSON.stringify");
            }
            return str("", { "": value });
        };
    }
    if (typeof JSON.parse !== "function") {
        JSON.parse = function (text, reviver) {
            var j;
            function walk(holder, key) {
                var k, v, value = holder[key];
                if (value && typeof value === "object") {
                    for (k in value) {
                        if (Object.prototype.hasOwnProperty.call(value, k)) {
                            v = walk(value, k);
                            if (v !== undefined) { value[k] = v; } else { delete value[k]; }
                        }
                    }
                }
                return reviver.call(holder, key, value);
            }
            text = String(text);
            cx.lastIndex = 0;
            if (cx.test(text)) {
                text = text.replace(cx, function (a) {
                    return "\\u" + ("0000" + a.charCodeAt(0).toString(16)).slice(-4);
                });
            }
            if (/^[\],:{}\s]*$/.test(text.replace(/\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4})/g, "@").replace(/"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g, "]").replace(/(?:^|:|,)(?:\s*\[)+/g, ""))) {
                j = eval("(" + text + ")");
                return typeof reviver === "function" ? walk({ "": j }, "") : j;
            }
            throw new SyntaxError("JSON.parse");
        };
    }
}());


// ==============================================================================
// UTILITIES (Math for Smart Bake)
// ==============================================================================
function bezierY(t, x1, y1, x2, y2) {
    var mt = 1 - t;
    return 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t;
}

function bezierX(t, x1, x2) {
    var mt = 1 - t;
    return 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t;
}

function tFromX(x, x1, y1, x2, y2) {
    var t0 = 0; var t1 = 1; var t2 = x; var x2val, i;
    for (i = 0; i < 8; i++) {
        x2val = bezierX(t2, x1, x2) - x;
        if (Math.abs(x2val) < 0.0001) return t2;
        var d = 3 * (1 - t2) * (1 - t2) * x1 + 6 * (1 - t2) * t2 * (x2 - x1) + 3 * t2 * t2 * (1 - x2);
        if (Math.abs(d) < 0.00001) break;
        t2 = t2 - x2val / d;
    }
    t0 = 0; t1 = 1; t2 = x;
    if (t2 < t0) return t0;
    if (t2 > t1) return t1;
    while (t0 < t1) {
        x2val = bezierX(t2, x1, x2);
        if (Math.abs(x2val - x) < 0.0001) return t2;
        if (x > x2val) t0 = t2; else t1 = t2;
        t2 = (t1 - t0) * 0.5 + t0;
    }
    return t2;
}

function slopeAtX(x, x1, y1, x2, y2) {
    var t = tFromX(x, x1, y1, x2, y2);
    var mt = 1 - t;
    var dx = 3 * mt * mt * x1 + 6 * mt * t * (x2 - x1) + 3 * t * t * (1 - x2);
    var dy = 3 * mt * mt * y1 + 6 * mt * t * (y2 - y1) + 3 * t * t * (1 - y2);
    if (Math.abs(dx) < 0.00001) return dy > 0 ? 99999 : -99999;
    return dy / dx;
}

function findRoots(a, b, c) {
    var roots = [];
    if (Math.abs(a) < 0.00001) {
        if (Math.abs(b) > 0.00001) {
            var r = -c / b;
            if (r >= 0 && r <= 1) roots.push(r);
        }
        return roots;
    }
    var delta = b * b - 4 * a * c;
    if (delta >= 0) {
        var sqrtDelta = Math.sqrt(delta);
        var r1 = (-b + sqrtDelta) / (2 * a);
        var r2 = (-b - sqrtDelta) / (2 * a);
        if (r1 >= 0 && r1 <= 1) roots.push(r1);
        if (r2 >= 0 && r2 <= 1) roots.push(r2);
    }
    return roots;
}

function findCriticalPoints(x1, y1, x2, y2) {
    var ay = 3 * y1 - 3 * y2 + 1;
    var by = -6 * y1 + 3 * y2;
    var cy = 3 * y1;
    var tRoots = findRoots(ay, by, cy);
    var xs = [];
    for (var i = 0; i < tRoots.length; i++) {
        var tx = bezierX(tRoots[i], x1, x2);
        xs.push(tx);
    }
    xs.push(0); xs.push(1);
    xs.sort(function (a, b) { return a - b; });
    var cleanXs = [xs[0]];
    for (var j = 1; j < xs.length; j++) {
        if (Math.abs(xs[j] - xs[j - 1]) > 0.001) cleanXs.push(xs[j]);
    }
    return cleanXs;
}

// ==============================================================================
// CORE LOGIC 
// ==============================================================================

function applyCubicBezier(jsonParams) {
    var p = JSON.parse(jsonParams);
    app.beginUndoGroup("FlexEase: Apply Cubic Bezier");
    try {
        var comp = app.project.activeItem;
        if (!comp || !(comp instanceof CompItem)) {
            throw new Error("Fokus Timeline hilang. Klik area Timeline/Layer lalu coba lagi!");
        }
        var selProps = comp.selectedProperties;
        if (!selProps || selProps.length === 0) {
            throw new Error("Tidak ada properti/keyframe yang terseleksi!");
        }
        var count = 0;
        for (var i = 0; i < selProps.length; i++) {
            var prop = selProps[i];
            if (prop.propertyType === PropertyType.PROPERTY && prop.numKeys > 0) {
                if (p.mode === "smart") {
                    count += applyBezierSmartBakeToProp(prop, p);
                } else {
                    count += applyBezierSimpleToProp(prop, p);
                }
            }
        }
        if (count === 0) throw new Error("Tidak ada keyframe yang terseleksi pada properti!");
        app.endUndoGroup();
        return JSON.stringify({ success: true, keyframesModified: count });
    } catch (e) {
        app.endUndoGroup();
        return JSON.stringify({ error: e.toString() });
    }
}

function applyBezierSimpleToProp(prop, p) {
    var count = 0;
    if (!prop.canSetExpression) return count;

    var selectedKeys = prop.selectedKeys;
    if (!selectedKeys || selectedKeys.length === 0) {
        selectedKeys = [];
        for (var k = 1; k <= prop.numKeys; k++) selectedKeys.push(k);
    }

    var infX1 = Math.max(0.001, Math.min(0.999, p.p1x));
    var infX2 = Math.max(0.001, Math.min(0.999, 1 - p.p2x));

    var isKeySelected = {};
    for (var si = 0; si < selectedKeys.length; si++) {
        isKeySelected[selectedKeys[si]] = true;
    }

    for (var si = 0; si < selectedKeys.length; si++) {
        var k = selectedKeys[si];
        var prevSelected = k > 1 && isKeySelected[k - 1];
        var nextSelected = k < prop.numKeys && isKeySelected[k + 1];

        try {
            prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
            var valType = prop.propertyValueType;
            var dim = 1;
            if (valType === PropertyValueType.TwoD || valType === PropertyValueType.TwoD_SPATIAL) dim = 2;
            else if (valType === PropertyValueType.ThreeD || valType === PropertyValueType.ThreeD_SPATIAL || valType === PropertyValueType.COLOR) dim = 3;

            var isSpatial = valType === PropertyValueType.TwoD_SPATIAL || valType === PropertyValueType.ThreeD_SPATIAL;
            var easeInArray = [];
            var easeOutArray = [];

            if (isSpatial) {
                var speedIn = 0, speedOut = 0;
                if (prevSelected) {
                    var dtIn = prop.keyTime(k) - prop.keyTime(k - 1);
                    var v1 = prop.keyValue(k - 1), v2 = prop.keyValue(k);
                    var dx = v2[0] - v1[0], dy = v2[1] - v1[1], dz = dim === 3 ? v2[2] - v1[2] : 0;
                    var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                    if (dtIn > 0) speedIn = ((1 - p.p2y) / infX2) * (dist / dtIn);
                }
                if (nextSelected) {
                    var dtOut = prop.keyTime(k + 1) - prop.keyTime(k);
                    var v1 = prop.keyValue(k), v2 = prop.keyValue(k + 1);
                    var dx = v2[0] - v1[0], dy = v2[1] - v1[1], dz = dim === 3 ? v2[2] - v1[2] : 0;
                    var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                    if (dtOut > 0) speedOut = (p.p1y / infX1) * (dist / dtOut);
                }
                var eInInf = prevSelected ? infX2 * 100 : 33.33;
                var eOutInf = nextSelected ? infX1 * 100 : 33.33;
                easeInArray.push(new KeyframeEase(speedIn, eInInf));
                easeOutArray.push(new KeyframeEase(speedOut, eOutInf));
            } else {
                for (var d = 0; d < dim; d++) {
                    var speedIn = 0, speedOut = 0;
                    if (prevSelected) {
                        var dtIn = prop.keyTime(k) - prop.keyTime(k - 1);
                        var v1 = prop.keyValue(k - 1), v2 = prop.keyValue(k);
                        var dv = dim > 1 ? v2[d] - v1[d] : v2 - v1;
                        if (dtIn > 0) speedIn = ((1 - p.p2y) / infX2) * (dv / dtIn);
                    }
                    if (nextSelected) {
                        var dtOut = prop.keyTime(k + 1) - prop.keyTime(k);
                        var v1 = prop.keyValue(k), v2 = prop.keyValue(k + 1);
                        var dv = dim > 1 ? v2[d] - v1[d] : v2 - v1;
                        if (dtOut > 0) speedOut = (p.p1y / infX1) * (dv / dtOut);
                    }
                    var eInInf = prevSelected ? infX2 * 100 : 33.33;
                    var eOutInf = nextSelected ? infX1 * 100 : 33.33;
                    easeInArray.push(new KeyframeEase(speedIn, eInInf));
                    easeOutArray.push(new KeyframeEase(speedOut, eOutInf));
                }
            }
            prop.setTemporalEaseAtKey(k, easeInArray, easeOutArray);
            count++;
        } catch (e) {
            throw new Error("Error at key " + k + ": " + e.toString());
        }
    }
    return count;
}

function applyBezierSmartBakeToProp(prop, p) {
    var count = 0;
    if (!prop.canSetExpression || prop.numKeys < 2) return count;

    var selectedKeys = prop.selectedKeys;
    if (!selectedKeys || selectedKeys.length === 0) {
        selectedKeys = [];
        for (var k = 1; k <= prop.numKeys; k++) selectedKeys.push(k);
    }

    if (selectedKeys.length < 2) return count;

    var firstKey = selectedKeys[0];
    var lastKey = selectedKeys[selectedKeys.length - 1];

    var t1 = prop.keyTime(firstKey);
    var t2 = prop.keyTime(lastKey);
    var v1 = prop.keyValue(firstKey);
    var v2 = prop.keyValue(lastKey);
    var duration = t2 - t1;

    for (var k = lastKey - 1; k > firstKey; k--) {
        prop.removeKey(k);
    }

    var criticalXs = findCriticalPoints(p.p1x, p.p1y, p.p2x, p.p2y);
    for (var ci = 0; ci < criticalXs.length; ci++) {
        var cx = criticalXs[ci];
        var tParam = tFromX(cx, p.p1x, p.p1y, p.p2x, p.p2y);
        var cy = bezierY(tParam, p.p1x, p.p1y, p.p2x, p.p2y);

        var tTime = t1 + cx * duration;
        var val;
        if (v1.length !== undefined) {
            val = [];
            for (var d = 0; d < v1.length; d++) {
                val[d] = v1[d] + (v2[d] - v1[d]) * cy;
            }
        } else {
            val = v1 + (v2 - v1) * cy;
        }
        var idx = prop.addKey(tTime);
        prop.setValueAtKey(idx, val);
        count++;
    }

    var fIdx = -1, lIdx = -1;
    for (var k = 1; k <= prop.numKeys; k++) {
        if (Math.abs(prop.keyTime(k) - t1) < 0.0001) fIdx = k;
        if (Math.abs(prop.keyTime(k) - t2) < 0.0001) lIdx = k;
    }
    if (fIdx === -1 || lIdx === -1) return count;

    var allKeyTimes = [];
    for (var k = fIdx; k <= lIdx; k++) allKeyTimes.push(prop.keyTime(k));

    for (var k = fIdx; k <= lIdx; k++) {
        var ki = k - fIdx;
        var xNorm = duration > 0 ? (prop.keyTime(k) - t1) / duration : 0;
        xNorm = Math.max(0, Math.min(1, xNorm));

        try {
            prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
            var slope = slopeAtX(xNorm, p.p1x, p.p1y, p.p2x, p.p2y);
            var segWidthLeft = ki > 0 ? xNorm - (prop.keyTime(fIdx + ki - 1) - t1) / duration : xNorm;
            var segWidthRight = ki < allKeyTimes.length - 1 ? (prop.keyTime(fIdx + ki + 1) - t1) / duration - xNorm : 1 - xNorm;

            var inInf;
            if (k === fIdx) { inInf = 33.33; }
            else {
                var absSlope = Math.abs(slope);
                if (absSlope < 0.1) inInf = 99;
                else inInf = Math.max(1, Math.min(99, segWidthLeft * 100 * 0.5));
            }

            var outInf;
            if (k === lIdx) { outInf = 33.33; }
            else {
                var absSlope2 = Math.abs(slope);
                if (absSlope2 < 0.1) outInf = 99;
                else outInf = Math.max(1, Math.min(99, segWidthRight * 100 * 0.5));
            }

            if (k === fIdx) outInf = Math.max(1, Math.min(99, p.p1x * 100));
            if (k === lIdx) inInf = Math.max(1, Math.min(99, (1 - p.p2x) * 100));

            var easeIn = new KeyframeEase(0, inInf);
            var easeOut = new KeyframeEase(0, outInf);
            prop.setTemporalEaseAtKey(k, [easeIn], [easeOut]);
        } catch (e) {
            throw new Error("SmartBake err key " + k + ": " + e.toString());
        }
    }
    return count;
}

function applyElastic(jsonParams) {
    var p = JSON.parse(jsonParams);
    app.beginUndoGroup("FlexEase: Apply Elastic");
    var isMirrored = p.isMirrored || false;
    var exprTemplate = [
        "// FlexEase Elastic",
        "var amp = " + p.amplitude.toFixed(4) + ";",
        "var freq = " + p.frequency.toFixed(4) + ";",
        "var decay = " + p.decay.toFixed(4) + ";",
        "var isMirrored = " + isMirrored + ";",
        "var n = numKeys;",
        "var finalResult = value;",
        "if (n >= 2) {",
        "  var t1 = key(1).time; var t2 = key(n).time;",
        "  var v1 = key(1).value; var v2 = key(n).value;",
        "  var t = (t2 - t1) === 0 ? 0 : (time - t1) / (t2 - t1);",
        "  t = Math.max(0, Math.min(1, t));",
        "  if (isMirrored) t = 1 - t;",
        "  var ease = 1 - amp * Math.exp(-decay * t) * Math.cos(freq * Math.PI * 2 * t);",
        "  var finalEase = isMirrored ? (1 - ease) : ease;",
        "  if (v1.length) {",
        "    var resArr = [];",
        "    for (var i = 0; i < v1.length; i++) resArr.push(v1[i] + (v2[i] - v1[i]) * finalEase);",
        "    finalResult = resArr;",
        "  } else {",
        "    finalResult = v1 + (v2 - v1) * finalEase;",
        "  }",
        "}",
        "finalResult;"
    ].join("\n");
    try {
        var count = applyExpressionToSelected(exprTemplate);
        app.endUndoGroup();
        return JSON.stringify({ success: true, keyframesModified: count, expression: exprTemplate });
    } catch (e) {
        app.endUndoGroup();
        return JSON.stringify({ error: e.toString() });
    }
}

function applyBounce(jsonParams) {
    var p = JSON.parse(jsonParams);
    app.beginUndoGroup("FlexEase: Apply Bounce");
    var isMirrored = p.isMirrored || false;
    var exprTemplate = [
        "// FlexEase Bounce",
        "var bounces = " + Math.round(p.bounces) + ";",
        "var stiffness = " + p.stiffness.toFixed(4) + ";",
        "var isMirrored = " + isMirrored + ";",
        "var n = numKeys;",
        "var finalResult = value;",
        "if (n >= 2) {",
        "  var t1 = key(1).time; var t2 = key(n).time;",
        "  var v1 = key(1).value; var v2 = key(n).value;",
        "  var t = (t2 - t1) === 0 ? 0 : (time - t1) / (t2 - t1);",
        "  t = Math.max(0, Math.min(1, t));",
        "  if (isMirrored) t = 1 - t;",
        "  var segs = bounces + 1;",
        "  var seg = Math.min(Math.floor(t * segs), segs - 1);",
        "  var segStart = seg / segs; var segEnd = (seg + 1) / segs;",
        "  var segMid = (segStart + segEnd) / 2; var halfWidth = (segEnd - segStart) / 2;",
        "  var nt = halfWidth === 0 ? 0 : (t - segMid) / halfWidth;",
        "  var ease = 1 - Math.pow(stiffness, seg) * (1 - nt * nt);",
        "  var finalEase = isMirrored ? (1 - ease) : ease;",
        "  if (v1.length) {",
        "    var resArr = [];",
        "    for (var i = 0; i < v1.length; i++) resArr.push(v1[i] + (v2[i] - v1[i]) * finalEase);",
        "    finalResult = resArr;",
        "  } else {",
        "    finalResult = v1 + (v2 - v1) * finalEase;",
        "  }",
        "}",
        "finalResult;"
    ].join("\n");
    try {
        var count = applyExpressionToSelected(exprTemplate);
        app.endUndoGroup();
        return JSON.stringify({ success: true, keyframesModified: count, expression: exprTemplate });
    } catch (e) {
        app.endUndoGroup();
        return JSON.stringify({ error: e.toString() });
    }
}

function applySteps(jsonParams) {
    var p = JSON.parse(jsonParams);
    var steps = Math.round(p.count);
    var position = p.position || "end";
    app.beginUndoGroup("FlexEase: Apply Steps");
    try {
        var comp = app.project.activeItem;
        if (!comp || !(comp instanceof CompItem)) {
            throw new Error("Fokus Timeline hilang. Klik area Timeline/Layer lalu coba lagi!");
        }
        var selProps = comp.selectedProperties;
        if (!selProps || selProps.length === 0) {
            throw new Error("Tidak ada properti/keyframe yang terseleksi!");
        }
        var count = 0;
        for (var i = 0; i < selProps.length; i++) {
            var prop = selProps[i];
            if (prop.propertyType === PropertyType.PROPERTY && prop.numKeys >= 2) {
                count += applyStepsToProp(prop, steps, position);
            }
        }
        if (count === 0) throw new Error("Tidak ada keyframe yang terseleksi!");
        app.endUndoGroup();
        return JSON.stringify({ success: true, keyframesCreated: count });
    } catch (e) {
        app.endUndoGroup();
        return JSON.stringify({ error: e.toString() });
    }
}

function applyStepsToProp(prop, steps, position) {
    var count = 0;
    if (!prop.canSetExpression) return count;

    var selectedKeys = prop.selectedKeys;
    if (!selectedKeys || selectedKeys.length === 0) {
        selectedKeys = [];
        for (var k = 1; k <= prop.numKeys; k++) selectedKeys.push(k);
    }

    if (selectedKeys.length < 2) return count;

    var firstKey = selectedKeys[0];
    var lastKey = selectedKeys[selectedKeys.length - 1];

    if (firstKey === lastKey) return count;

    var t1 = prop.keyTime(firstKey);
    var t2 = prop.keyTime(lastKey);
    var v1 = prop.keyValue(firstKey);
    var v2 = prop.keyValue(lastKey);
    var duration = t2 - t1;

    for (var k = lastKey - 1; k > firstKey; k--) {
        prop.removeKey(k);
    }

    prop.setInterpolationTypeAtKey(firstKey, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD);

    for (var s = 1; s < steps; s++) {
        var fraction;
        var valFraction = s / steps;
        if (position === "start") fraction = s / steps;
        else if (position === "both") fraction = (s - 0.5) / steps;
        else fraction = s / steps;

        var t = t1 + fraction * duration;
        var val;
        if (v1.length) {
            val = [];
            for (var d = 0; d < v1.length; d++) val[d] = v1[d] + (v2[d] - v1[d]) * valFraction;
        } else {
            val = v1 + (v2 - v1) * valFraction;
        }

        var newKeyIdx = prop.addKey(t);
        prop.setValueAtKey(newKeyIdx, val);
        prop.setInterpolationTypeAtKey(newKeyIdx, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD);
        count++;
    }
    return count;
}

function applyCustomPath(jsonParams) {
    var p = JSON.parse(jsonParams);
    var mode = p.mode || "bake";
    app.beginUndoGroup("Curve Editor: Apply Custom Path");
    try {
        if (mode === "bake") {
            var result = bakeCustomPath(p.points);
            app.endUndoGroup();
            return JSON.stringify(result);
        } else {
            var expr = buildCustomPathExpression(p.points, p.isMirrored || false);
            var count = applyExpressionToSelected(expr);
            app.endUndoGroup();
            return JSON.stringify({ success: true, keyframesModified: count, expression: expr });
        }
    } catch (e) {
        app.endUndoGroup();
        return JSON.stringify({ error: e.toString() });
    }
}

function bakeCustomPath(points) {
    var comp = app.project.activeItem;
    if (!comp || !(comp instanceof CompItem)) {
        throw new Error("Fokus Timeline hilang. Klik area Timeline/Layer lalu coba lagi!");
    }
    var selProps = comp.selectedProperties;
    if (!selProps || selProps.length === 0) {
        throw new Error("Tidak ada properti/keyframe yang terseleksi!");
    }
    var totalCreated = 0;
    for (var i = 0; i < selProps.length; i++) {
        var prop = selProps[i];
        if (prop.propertyType === PropertyType.PROPERTY && prop.numKeys >= 2) {
            totalCreated += bakeToProp(prop, points);
        }
    }
    if (totalCreated === 0) throw new Error("Tidak ada keyframe yang terseleksi!");
    return { success: true, keyframesCreated: totalCreated };
}

function bakeToProp(prop, points) {
    var count = 0;
    var n = points.length;
    var selectedKeys = prop.selectedKeys;
    if (!selectedKeys || selectedKeys.length === 0) {
        selectedKeys = [];
        for (var k = 1; k <= prop.numKeys; k++) selectedKeys.push(k);
    }
    if (selectedKeys.length < 2) return count;
    var firstKey = selectedKeys[0];
    var lastKey = selectedKeys[selectedKeys.length - 1];
    var t1 = prop.keyTime(firstKey);
    var t2 = prop.keyTime(lastKey);
    var v1 = prop.keyValue(firstKey);
    var v2 = prop.keyValue(lastKey);
    var duration = t2 - t1;
    for (var k = lastKey - 1; k > firstKey; k--) {
        prop.removeKey(k);
    }
    for (var pt = 1; pt < n - 1; pt++) {
        var pX = points[pt].x;
        var pY = points[pt].y;
        var t = t1 + pX * duration;
        var val;
        if (v1.length) {
            val = [];
            for (var d = 0; d < v1.length; d++) {
                val[d] = v1[d] + (v2[d] - v1[d]) * pY;
            }
        } else {
            val = v1 + (v2 - v1) * pY;
        }
        var newKeyIdx = prop.addKey(t);
        prop.setValueAtKey(newKeyIdx, val);
        prop.setInterpolationTypeAtKey(
            newKeyIdx,
            KeyframeInterpolationType.BEZIER,
            KeyframeInterpolationType.BEZIER
        );
        count++;
    }
    return count;
}

function buildCustomPathExpression(points, isMirrored) {
    var xArr = [];
    var yArr = [];
    for (var i = 0; i < points.length; i++) {
        xArr.push(points[i].x.toFixed(4));
        yArr.push(points[i].y.toFixed(4));
    }
    return [
        "// Custom Path",
        "var isMirrored = " + isMirrored + ";",
        "var pX = [" + xArr.join(",") + "];",
        "var pY = [" + yArr.join(",") + "];",
        "var n = numKeys;",
        "if (n < 2) value;",
        "else {",
        "  var t1 = key(1).time; var t2 = key(n).time;",
        "  var v1 = key(1).value; var v2 = key(n).value;",
        "  var t = (time - t1) / (t2 - t1); t = Math.max(0, Math.min(1, t));",
        "  if (isMirrored) t = 1 - t;",
        "  var idx = 0;",
        "  for(var i=0; i<pX.length-1; i++){ if(t>=pX[i] && t<=pX[i+1]){ idx=i; break; } }",
        "  var tNorm = (t - pX[idx]) / Math.max(0.0001, (pX[idx+1] - pX[idx]));",
        "  var p0 = pY[Math.max(0, idx-1)];",
        "  var p1 = pY[idx];",
        "  var p2 = pY[idx+1];",
        "  var p3 = pY[Math.min(pY.length-1, idx+2)];",
        "  var t2 = tNorm * tNorm; var t3 = t2 * tNorm;",
        "  var ease = 0.5 * ((2 * p1) + (-p0 + p2) * tNorm + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);",
        "  var finalEase = isMirrored ? (1 - ease) : ease;",
        "  if (v1.length) {",
        "    var result = [];",
        "    for (var i = 0; i < v1.length; i++) result[i] = v1[i] + (v2[i] - v1[i]) * finalEase;",
        "    result;",
        "  } else {",
        "    v1 + (v2 - v1) * finalEase;",
        "  }",
        "}"
    ].join("\n");
}

function applyExpressionToSelected(expressionString) {
    var count = 0;
    var comp = app.project.activeItem;
    if (!comp || !(comp instanceof CompItem)) {
        throw new Error("Fokus Timeline hilang. Klik area Timeline/Layer lalu coba lagi!");
    }
    var selProps = comp.selectedProperties;
    if (!selProps || selProps.length === 0) {
        throw new Error("Tidak ada properti/keyframe yang terseleksi!");
    }
    for (var pi = 0; pi < selProps.length; pi++) {
        var prop = selProps[pi];
        if (prop.propertyType === PropertyType.PROPERTY && prop.canSetExpression && prop.numKeys >= 2) {
            prop.expression = expressionString;
            count++;
        }
    }
    if (count === 0) {
        throw new Error("Pilih properti yang bisa diberi expression (memiliki minimal 2 keyframe)!");
    }
    return count;
}

function removeExpressions() {
    app.beginUndoGroup("FlexEase: Remove Expression");
    try {
        var comp = app.project.activeItem;
        if (!comp || !(comp instanceof CompItem)) {
            throw new Error("Fokus Timeline hilang. Klik area Timeline/Layer lalu coba lagi!");
        }
        var selProps = comp.selectedProperties;
        if (!selProps || selProps.length === 0) {
            throw new Error("Tidak ada properti yang terseleksi!");
        }
        var count = 0;
        for (var i = 0; i < selProps.length; i++) {
            var prop = selProps[i];
            if (prop.propertyType === PropertyType.PROPERTY && prop.canSetExpression) {
                if (prop.expression !== "") {
                    prop.expression = "";
                    count++;
                }
            }
        }
        app.endUndoGroup();
        return JSON.stringify({ success: true, modified: count });
    } catch (e) {
        app.endUndoGroup();
        return JSON.stringify({ error: e.toString() });
    }
}

// ==============================================================================
// HOST DETECTION
// ==============================================================================
var IS_PPRO = false;
try {
    // In Premiere Pro, app.name contains "Adobe Premiere Pro"
    // In After Effects, there's no app.name but there IS CompItem
    if (typeof CompItem === "undefined") {
        IS_PPRO = true;
    }
} catch (e) {
    IS_PPRO = false;
}

// ==============================================================================
// SHARED EASING MATH (used by PPro bake)
// ==============================================================================
function evalCubicBezierAtT(t, p1x, p1y, p2x, p2y) {
    // Attempt to find the Bezier parameter 'u' such that X(u) = t
    var u = t;
    for (var i = 0; i < 8; i++) {
        var cx = 3 * (1 - u) * (1 - u) * u * p1x + 3 * (1 - u) * u * u * p2x + u * u * u;
        var dx = 3 * (1 - u) * (1 - u) * p1x + 6 * (1 - u) * u * (p2x - p1x) + 3 * u * u * (1 - p2x);
        if (Math.abs(dx) < 0.0001) break;
        u -= (cx - t) / dx;
        u = Math.max(0, Math.min(1, u));
    }
    return 3 * (1 - u) * (1 - u) * u * p1y + 3 * (1 - u) * u * u * p2y + u * u * u;
}

function evalElasticAtT(t, amplitude, frequency, decay) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return 1 - amplitude * Math.exp(-decay * t) * Math.cos(frequency * Math.PI * 2 * t);
}

function evalBounceAtT(t, bounces, stiffness) {
    if (t >= 1) return 1;
    if (t <= 0) return 0;
    var b = Math.round(bounces);
    var cycle = Math.PI * 2 * b * Math.pow(t, 1.2);
    var damp = Math.pow(stiffness, t * 10);
    return 1 - Math.abs(Math.cos(cycle)) * damp * (1 - t);
}

function evalStepsAtT(t, numSteps) {
    if (t >= 1) return 1;
    return Math.floor(t * numSteps) / numSteps;
}

function evalCatmullRomAtT(t, points) {
    if (!points || points.length < 2) return t;
    // Find segment
    var idx = 0;
    for (var i = 0; i < points.length - 1; i++) {
        if (t >= points[i].x && t <= points[i + 1].x) { idx = i; break; }
    }
    var p1 = points[idx];
    var p2 = points[idx + 1] || points[points.length - 1];
    var p0 = points[Math.max(0, idx - 1)];
    var p3 = points[Math.min(points.length - 1, idx + 2)];
    var tNorm = (t - p1.x) / Math.max(0.0001, (p2.x - p1.x));
    var t2 = tNorm * tNorm;
    var t3 = t2 * tNorm;
    return 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * tNorm + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
}

// ==============================================================================
// PREMIERE PRO — BAKE ENGINE
// ==============================================================================
function pproBake(jsonParams, modelType) {
    var p = JSON.parse(jsonParams);
    var FRAME_INTERVAL = 2; // Bake every 2 frames

    var seq = app.project.activeSequence;
    if (!seq) return JSON.stringify({ error: "Tidak ada sequence aktif di Premiere Pro." });

    var selection = seq.getSelection();
    if (!selection || selection.length === 0) return JSON.stringify({ error: "Tidak ada klip terpilih di timeline." });

    var fps = seq.getSettings().videoFrameRate.ticks;
    var ticksPerSecond = 254016000000;
    var fpsNum = ticksPerSecond / parseInt(fps, 10);
    if (isNaN(fpsNum) || fpsNum <= 0) fpsNum = 24;
    var frameDuration = 1.0 / fpsNum;

    var totalCreated = 0;

    for (var ci = 0; ci < selection.length; ci++) {
        var clip = selection[ci];
        var components = clip.components;
        if (!components) continue;

        for (var co = 0; co < components.numItems; co++) {
            var comp = components[co];
            var props = comp.properties;
            if (!props) continue;

            for (var pi = 0; pi < props.numItems; pi++) {
                var prop = props[pi];
                if (!prop.isTimeVarying || !prop.isTimeVarying()) continue;

                var keys = prop.getKeys();
                if (!keys || keys.length < 2) continue;

                // Bake between first and last key
                var firstTime = keys[0];
                var lastTime = keys[keys.length - 1];
                var firstVal = prop.getValueAtKey(firstTime);
                var lastVal = prop.getValueAtKey(lastTime);
                var duration = lastTime.seconds - firstTime.seconds;
                if (duration <= 0) continue;

                // Remove intermediate keys
                for (var kr = keys.length - 2; kr >= 1; kr--) {
                    prop.removeKey(keys[kr]);
                }

                // Bake new keyframes
                var totalFrames = Math.round(duration / frameDuration);
                for (var f = FRAME_INTERVAL; f < totalFrames; f += FRAME_INTERVAL) {
                    var t = f / totalFrames; // normalized 0-1
                    var ease = 0;

                    switch (modelType) {
                        case "bezier":
                            ease = evalCubicBezierAtT(t, p.p1x || 0.25, p.p1y || 0.1, p.p2x || 0.25, p.p2y || 1.0);
                            break;
                        case "elastic":
                            ease = evalElasticAtT(t, p.amplitude || 1, p.frequency || 2, p.decay || 4);
                            break;
                        case "bounce":
                            ease = evalBounceAtT(t, p.bounces || 3, p.stiffness || 0.6);
                            break;
                        case "steps":
                            ease = evalStepsAtT(t, p.count || 6);
                            break;
                        case "custom":
                            ease = evalCatmullRomAtT(t, p.points || [{ x: 0, y: 0 }, { x: 1, y: 1 }]);
                            break;
                        default:
                            ease = t; // linear fallback
                    }

                    if (p.isMirrored) ease = 1 - ease;

                    // Calculate interpolated value
                    var newTime = firstTime.seconds + t * duration;
                    var newTicks = new Time();
                    newTicks.seconds = newTime;
                    var val;

                    if (typeof firstVal === "number") {
                        val = firstVal + (lastVal - firstVal) * ease;
                    } else {
                        // Array value (like [x, y])
                        val = firstVal; // fallback
                    }

                    prop.addKey(newTicks);
                    prop.setValueAtKey(newTicks, val);
                    try {
                        prop.setInterpolationTypeAtKey(newTicks, 0); // Linear
                    } catch (e2) { /* some props don't support this */ }
                    totalCreated++;
                }
            }
        }
    }

    if (totalCreated === 0) return JSON.stringify({ error: "Tidak ada keyframe yang bisa di-bake pada klip terpilih." });
    return JSON.stringify({ success: true, keyframesCreated: totalCreated });
}

// ==============================================================================
// TOP LEVEL ERROR WRAPPERS (Called by UI) — Host-aware
// ==============================================================================
function tcb(p) {
    try {
        if (IS_PPRO) return pproBake(p, "bezier");
        return applyCubicBezier(p);
    } catch (e) { return JSON.stringify({ error: e.toString() }); }
}
function te(p) {
    try {
        if (IS_PPRO) return pproBake(p, "elastic");
        return applyElastic(p);
    } catch (e) { return JSON.stringify({ error: e.toString() }); }
}
function tb(p) {
    try {
        if (IS_PPRO) return pproBake(p, "bounce");
        return applyBounce(p);
    } catch (e) { return JSON.stringify({ error: e.toString() }); }
}
function ts(p) {
    try {
        if (IS_PPRO) return pproBake(p, "steps");
        return applySteps(p);
    } catch (e) { return JSON.stringify({ error: e.toString() }); }
}
function tcp(p) {
    try {
        if (IS_PPRO) return pproBake(p, "custom");
        return applyCustomPath(p);
    } catch (e) { return JSON.stringify({ error: e.toString() }); }
}
function tr() {
    try {
        if (IS_PPRO) return JSON.stringify({ success: true, modified: 0 }); // PPro has no expressions
        return removeExpressions();
    } catch (e) { return JSON.stringify({ error: e.toString() }); }
}
function tc() {
    try {
        if (IS_PPRO) return JSON.stringify([]);
        var comp = app.project.activeItem;
        if (!comp || !(comp instanceof CompItem)) {
            return JSON.stringify({ error: "Fokus Timeline hilang. Klik area Timeline/Layer lalu coba lagi!" });
        }
        return JSON.stringify([]);
    } catch (e) {
        return JSON.stringify({ error: e.toString() });
    }
}
function ping() {
    if (IS_PPRO) {
        var seqName = null;
        try { seqName = app.project.activeSequence ? app.project.activeSequence.name : null; } catch (e) {}
        return JSON.stringify({
            status: "ok",
            host: "PPRO",
            aeVersion: app.version,
            activeComp: seqName
        });
    }
    return JSON.stringify({
        status: "ok",
        host: "AEFT",
        aeVersion: app.version,
        activeComp: app.project.activeItem ? app.project.activeItem.name : null,
    });
}
function getPlayheadInfo() {
    if (IS_PPRO) {
        try {
            var seq = app.project.activeSequence;
            if (!seq) return JSON.stringify({ error: "no active sequence" });
            return JSON.stringify({ time: seq.getPlayerPosition().seconds, range: null });
        } catch (e) {
            return JSON.stringify({ time: 0, range: null });
        }
    }
    var comp = app.project.activeItem;
    if (!comp || !(comp instanceof CompItem)) return JSON.stringify({ error: "no active comp" });
    var result = { time: comp.time, range: null };
    try {
        var selProps = comp.selectedProperties;
        if (selProps && selProps.length > 0) {
            for (var pi = 0; pi < selProps.length; pi++) {
                var sp = selProps[pi];
                if (sp.numKeys && sp.numKeys > 1) {
                    result.range = [sp.keyTime(1), sp.keyTime(sp.numKeys)];
                    break;
                }
            }
        }
    } catch (e) { result.error = e.toString(); }
    return JSON.stringify(result);
}

