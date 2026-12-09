/*!
 * captioncheck.js — 자막 규격 점검 엔진 (의존 0, 브라우저·Node 공용)
 *
 * 입력: SRT 또는 WebVTT 텍스트, 언어(ko/en).
 * 출력: 여덟 축의 점수, 자막별 판정(초당 글자·줄 길이·표시 시간), 리듬 띠, 고친 SRT, 점검 조서 문장.
 *
 * 기준값은 방송·영상 납품에서 흔히 쓰는 실무 기준을 이 도구가 정한 값이며, 기관·플랫폼의
 * 납품 규격을 대신하지 않습니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "speed", max: 18 },
  { key: "lineLen", max: 14 },
  { key: "lines", max: 8 },
  { key: "duration", max: 16 },
  { key: "overlap", max: 14 },
  { key: "gap", max: 8 },
  { key: "balance", max: 6 },
  { key: "hygiene", max: 16 },
];

export const LIMITS = {
  cps: { ko: 8, en: 15 },
  lineChars: { ko: 20, en: 42 },
  minDur: 0.8,
  goodDur: 1.0,
  maxDur: 7.0,
  veryLongDur: 10.0,
  minGap: 0.08,
  balanceRatio: 0.35,
  maxLines: 2,
};

const PEN = { high: 6, med: 2, low: 0.8 };

/* ── 시간 ─────────────────────────────────────────────────────────── */

export function parseTime(s) {
  const m = String(s || "").trim().match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})$/);
  if (!m) return null;
  const h = m[1] === undefined ? 0 : +m[1];
  const mi = +m[2];
  const se = +m[3];
  const ms = +m[4].padEnd(3, "0");
  if (mi > 59 || se > 59) return null;
  return ((h * 60 + mi) * 60 + se) * 1000 + ms;
}

export function fmtTime(ms, sep = ",") {
  const t = Math.max(0, Math.round(ms));
  const h = Math.floor(t / 3600000);
  const m = Math.floor((t % 3600000) / 60000);
  const s = Math.floor((t % 60000) / 1000);
  const f = t % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}${sep}${String(f).padStart(3, "0")}`;
}

/* ── 파싱 ─────────────────────────────────────────────────────────── */

const TS = /((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})/;

export function parseSubs(text) {
  const raw = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  if (!raw) return { ok: false, error: "empty" };
  const lines = raw.split("\n");
  const vtt = /^WEBVTT/i.test(lines[0] || "");
  const cues = [];
  const bad = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    const m = line.match(TS);
    if (!m) {
      i++;
      continue;
    }
    const start = parseTime(m[1]);
    const end = parseTime(m[2]);
    const cueNo = cues.length + 1;
    if (start === null || end === null) {
      bad.push({ line: i + 1, raw: line });
      i++;
      continue;
    }
    const body = [];
    i++;
    while (i < lines.length && lines[i].trim() !== "" && !TS.test(lines[i])) {
      body.push(lines[i].replace(/\s+$/g, ""));
      i++;
    }
    // WebVTT 설정(align:start 등)은 시간 줄 끝에 붙는다.
    cues.push({ no: cueNo, start, end, lines: body });
  }
  if (!cues.length) return { ok: false, error: "format" };
  return { ok: true, format: vtt ? "vtt" : "srt", cues, bad };
}

/* ── 자막 한 건의 지표 ─────────────────────────────────────────────── */

export function textOf(cue) {
  return cue.lines.join("\n");
}

export function charCount(cue) {
  return cue.lines.join("").replace(/\s+/g, "").length;
}

export function cpsOf(cue) {
  const dur = (cue.end - cue.start) / 1000;
  if (dur <= 0) return 0;
  return Math.round((charCount(cue) / dur) * 10) / 10;
}

export function measure(cue, lang = "ko") {
  const dur = Math.max(0, (cue.end - cue.start) / 1000);
  const lengths = cue.lines.map((l) => [...l].length);
  return {
    dur: Math.round(dur * 100) / 100,
    chars: charCount(cue),
    cps: cpsOf(cue),
    nLines: cue.lines.filter((l) => l.trim()).length,
    maxLine: lengths.length ? Math.max(...lengths) : 0,
    limitLine: LIMITS.lineChars[lang],
    limitCps: LIMITS.cps[lang],
  };
}

/* ── 점검 ─────────────────────────────────────────────────────────── */

export function gradeOf(score) {
  if (score >= 97) return "A+";
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

const JAMO = /[\u3131-\u318e]/;
const MOJI = /[ÃÂ]|\uFFFD/;

export function analyze(text, opts = {}) {
  const lang = opts.lang === "en" ? "en" : "ko";
  const parsed = parseSubs(text);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const cues = parsed.cues.map((c) => ({ ...c, ...measure(c, lang), issues: [] }));
  const findings = [];
  const add = (axis, severity, code, count, nos, data = {}) => {
    findings.push({ axis, severity, code, count, cues: [...new Set(nos)].slice(0, 30), data });
  };

  const limitCps = LIMITS.cps[lang];
  const limitLine = LIMITS.lineChars[lang];
  const tightGaps = [];

  cues.forEach((c, i) => {
    const t = textOf(c);
    const plain = t.replace(/<[^>]*>/g, "");

    if (!plain.trim()) {
      add("hygiene", "high", "empty", 1, [c.no], { no: c.no });
      c.issues.push("empty");
    }
    if (c.cps > limitCps * 1.6) {
      add("speed", "high", "tooFast", 1, [c.no], { no: c.no, cps: c.cps, limit: limitCps });
      c.issues.push("tooFast");
    } else if (c.cps > limitCps) {
      add("speed", "med", "fast", 1, [c.no], { no: c.no, cps: c.cps, limit: limitCps });
      c.issues.push("fast");
    }

    if (c.maxLine > limitLine + 8) {
      add("lineLen", "high", "longLine", 1, [c.no], { no: c.no, len: c.maxLine, limit: limitLine });
      c.issues.push("longLine");
    } else if (c.maxLine > limitLine) {
      add("lineLen", "med", "wideLine", 1, [c.no], { no: c.no, len: c.maxLine, limit: limitLine });
      c.issues.push("wideLine");
    }

    if (c.nLines > LIMITS.maxLines) {
      add("lines", "high", "tooManyLines", 1, [c.no], { no: c.no, n: c.nLines });
      c.issues.push("tooManyLines");
    }

    if (c.end <= c.start) {
      add("overlap", "high", "zeroLength", 1, [c.no], { no: c.no });
      c.issues.push("zeroLength");
    } else if (c.dur < LIMITS.minDur) {
      add("duration", "high", "tooShort", 1, [c.no], { no: c.no, dur: c.dur, min: LIMITS.minDur });
      c.issues.push("tooShort");
    } else if (c.dur < LIMITS.goodDur) {
      add("duration", "med", "short", 1, [c.no], { no: c.no, dur: c.dur, min: LIMITS.goodDur });
      c.issues.push("short");
    } else if (c.dur > LIMITS.veryLongDur) {
      add("duration", "high", "veryLong", 1, [c.no], { no: c.no, dur: c.dur, max: LIMITS.maxDur });
      c.issues.push("veryLong");
    } else if (c.dur > LIMITS.maxDur) {
      add("duration", "med", "longCue", 1, [c.no], { no: c.no, dur: c.dur, max: LIMITS.maxDur });
      c.issues.push("longCue");
    }

    const next = cues[i + 1];
    if (next) {
      const gap = (next.start - c.end) / 1000;
      if (next.start < c.end) {
        add("overlap", "high", "overlap", 1, [c.no, next.no], { a: c.no, b: next.no, by: Math.round((c.end - next.start)) });
        c.issues.push("overlap");
      } else if (gap < LIMITS.minGap) {
        tightGaps.push([c.no, next.no]);
        c.issues.push("noGap");
      }
      if (next.start < c.start) {
        add("overlap", "med", "order", 1, [next.no], { a: c.no, b: next.no });
        next.issues.push("order");
      }
      if (plain.trim() && plain.trim() === textOf(next).replace(/<[^>]*>/g, "").trim()) {
        add("gap", "low", "repeat", 1, [c.no, next.no], { a: c.no, b: next.no });
        c.issues.push("repeat");
      }
    }

    if (c.nLines === 2) {
      const [a, b] = c.lines.map((l) => [...l.trim()].length);
      const small = Math.min(a, b);
      const big = Math.max(a, b);
      if (big > 0 && small / big < LIMITS.balanceRatio) {
        add("balance", "med", "unbalanced", 1, [c.no], { no: c.no, a, b });
        c.issues.push("unbalanced");
      }
    }

    if (/^\s|\s$/.test(t)) {
      add("hygiene", "low", "edgeSpace", 1, [c.no], { no: c.no });
      c.issues.push("edgeSpace");
    }
    if (/ {2,}|[ \t]+\n/.test(t)) {
      add("hygiene", "low", "doubleSpace", 1, [c.no], { no: c.no });
      c.issues.push("doubleSpace");
    }
    if (/(…\s*){2,}|\.{4,}/.test(plain)) {
      add("hygiene", "med", "ellipsis", 1, [c.no], { no: c.no });
      c.issues.push("ellipsis");
    }
    if (/(.)\1{2,}/.test(plain.replace(/\s/g, ""))) {
      add("hygiene", "med", "repeatChar", 1, [c.no], { no: c.no });
      c.issues.push("repeatChar");
    }
    if (JAMO.test(plain) && !c.issues.includes("repeatChar")) {
      add("hygiene", "med", "jamo", 1, [c.no], { no: c.no });
      c.issues.push("jamo");
    }
    if (MOJI.test(plain)) {
      add("hygiene", "med", "mojibake", 1, [c.no], { no: c.no });
      c.issues.push("mojibake");
    }
    const opens = (t.match(/<[a-z]/gi) || []).length;
    const closes = (t.match(/<\/[a-z]/gi) || []).length;
    if (opens !== closes) {
      add("hygiene", "med", "tag", 1, [c.no], { no: c.no });
      c.issues.push("tag");
    }
  });

  if (tightGaps.length) {
    add("gap", tightGaps.length >= 6 ? "med" : "low", "noGap", tightGaps.length, tightGaps.flat(), { pairs: tightGaps.slice(0, 3) });
  }

  /* 축 점수 */
  const axes = {};
  for (const a of AXES) {
    const fs = findings.filter((f) => f.axis === a.key);
    let pen = 0;
    for (const f of fs) pen += PEN[f.severity] * Math.max(1, f.count);
    axes[a.key] = { score: Math.round(Math.max(0, a.max - Math.min(a.max, pen)) * 10) / 10, count: fs.reduce((x, f) => x + f.count, 0), findings: fs.length };
  }
  let total = AXES.reduce((sum, a) => sum + axes[a.key].score, 0);
  total = Math.round(total * 10) / 10;

  /* 판정별 집계 */
  for (const c of cues) {
    const sev = c.issues.map((code) => findings.find((x) => x.code === code && x.cues.includes(c.no))).filter(Boolean).map((x) => x.severity);
    c.verdict = sev.includes("high") ? "fail" : sev.length ? "check" : "ok";
  }

  const last = cues.length ? Math.max(...cues.map((c) => c.end)) : 0;
  const totalChars = cues.reduce((a, c) => a + c.chars, 0);
  const stats = {
    cues: cues.length,
    format: parsed.format,
    duration: Math.round(last / 10) / 100,
    chars: totalChars,
    avgCps: Math.round((totalChars / Math.max(0.001, last / 1000)) * 10) / 10,
    maxCps: Math.max(0, ...cues.map((c) => c.cps)),
    overSpeed: cues.filter((c) => c.issues.includes("tooFast") || c.issues.includes("fast")).length,
    overlaps: cues.filter((c) => c.issues.includes("overlap")).length,
    tooShort: cues.filter((c) => c.issues.includes("tooShort") || c.issues.includes("short")).length,
    tooLong: cues.filter((c) => c.issues.includes("longCue") || c.issues.includes("veryLong")).length,
    threeLines: cues.filter((c) => c.issues.includes("tooManyLines")).length,
    failed: cues.filter((c) => c.verdict === "fail").length,
    check: cues.filter((c) => c.verdict === "check").length,
    ok: cues.filter((c) => c.verdict === "ok").length,
    badLines: parsed.bad.length,
  };

  return {
    ok: true,
    score: total,
    grade: gradeOf(total),
    band: total >= 90 ? "ready" : total >= 70 ? "partial" : "poor",
    axes,
    findings,
    cues,
    stats,
    lang,
    ruleDate: RULE_DATE,
  };
}

/* ── 고치기 ───────────────────────────────────────────────────────── */

export function splitLine(line, limit) {
  const words = String(line).trim().split(/\s+/).filter(Boolean);
  const out = [];
  let cur = "";
  for (const w of words) {
    if (!cur) cur = w;
    else if ([...cur].length + 1 + [...w].length <= limit) cur += " " + w;
    else {
      out.push(cur);
      cur = w;
    }
  }
  if (cur) out.push(cur);
  return out;
}

/** 규격에 맞춘 사본을 만든다 — 줄 나누기·최소 표시 시간·겹침 조정. 원본은 건드리지 않는다. */
export function fix(text, opts = {}) {
  const lang = opts.lang === "en" ? "en" : "ko";
  const parsed = parseSubs(text);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const limit = LIMITS.lineChars[lang];
  let changed = 0;
  const out = parsed.cues.map((c) => ({ ...c, lines: [...c.lines] }));

  for (let i = 0; i < out.length; i++) {
    const c = out[i];
    const before = textOf(c);
    // 빈 자막은 버린다.
    if (!before.replace(/<[^>]*>/g, "").trim()) {
      c.drop = true;
      changed++;
      continue;
    }
    // 세 줄 이상이면 두 줄로 다시 나눈다.
    if (c.lines.filter((l) => l.trim()).length > 2) {
      const joined = c.lines.join(" ").replace(/\s+/g, " ").trim();
      const parts = splitLine(joined, limit);
      if (parts.length > 1) {
        let best = 1;
        let bestMax = Infinity;
        for (let k = 1; k < parts.length; k++) {
          const a = parts.slice(0, k).join(" ");
          const b = parts.slice(k).join(" ");
          const mx = Math.max([...a].length, [...b].length);
          if (mx < bestMax) { bestMax = mx; best = k; }
        }
        c.lines = [parts.slice(0, best).join(" "), parts.slice(best).join(" ")].filter(Boolean);
      }
    }
    // 긴 줄 나누기 (최대 2줄)
    if (c.lines.length === 1 && [...c.lines[0]].length > limit) {
      const parts = splitLine(c.lines[0], limit);
      if (parts.length > 1) {
        // 두 줄의 최대 길이가 가장 짧아지는 지점에서 나눈다.
        let best = 1;
        let bestMax = Infinity;
        for (let k = 1; k < parts.length; k++) {
          const a = parts.slice(0, k).join(" ");
          const b = parts.slice(k).join(" ");
          const mx = Math.max([...a].length, [...b].length);
          if (mx < bestMax) { bestMax = mx; best = k; }
        }
        c.lines = [parts.slice(0, best).join(" "), parts.slice(best).join(" ")].filter(Boolean);
      }
    }
    c.lines = c.lines.map((l) => l.replace(/\s+$/, "").replace(/^\s+/, "").replace(/ {2,}/g, " "));
    if (textOf(c) !== before) changed++;

    // 최소 표시 시간 (다음 자막을 침범하지 않는 범위에서)
    const next = out.slice(i + 1).find((x) => !x.drop);
    const room = next ? next.start - 40 : Infinity;
    if (c.end <= c.start) {
      c.end = c.start + LIMITS.goodDur * 1000;
      changed++;
    } else if (c.end - c.start < LIMITS.goodDur * 1000) {
      const want = Math.min(c.start + LIMITS.goodDur * 1000, room);
      if (want > c.end) {
        c.end = want;
        changed++;
      }
    }
    // 겹침 조정
    if (next && c.end > next.start - 40) {
      c.end = Math.max(c.start + 200, next.start - 40);
      changed++;
    }
  }

  const kept = out.filter((c) => !c.drop);
  const body = kept.map((c, i) => `${i + 1}\n${fmtTime(c.start)} --> ${fmtTime(c.end)}\n${c.lines.join("\n")}`).join("\n\n") + "\n";
  return { ok: true, text: body, changed, cues: kept.length, dropped: out.length - kept.length };
}

/* ── 내보내기 ─────────────────────────────────────────────────────── */

export function toCsv(result, lang = "ko") {
  const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  const head = lang === "en"
    ? ["no", "start", "end", "seconds", "chars", "cps", "lines", "max line", "verdict", "issues"]
    : ["번호", "시작", "끝", "초", "글자", "CPS", "줄", "최대 줄", "판정", "문제"];
  const lines = [head.map(esc).join(",")];
  for (const c of result.cues) {
    lines.push([c.no, fmtTime(c.start), fmtTime(c.end), c.dur, c.chars, c.cps, c.nLines, c.maxLine, c.verdict, c.issues.join(" ")].map(esc).join(","));
  }
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
