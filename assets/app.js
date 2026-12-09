/*!
 * app.js — Captioncheck 화면. 셈은 captioncheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, fix, AXES, toCsv, fmtTime, VERSION, RULE_DATE, LIMITS } from "./captioncheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const LANG = EN ? "en" : "ko";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let fixed = null;

const codes = {
  ko: {
    tooFast: { t: "너무 빠른 자막", f: (d) => `${d.no}번 — 초당 ${d.cps}자(기준 ${d.limit}). 읽기 전에 지나갑니다.` },
    fast: { t: "조금 빠른 자막", f: (d) => `${d.no}번 — 초당 ${d.cps}자(기준 ${d.limit}).` },
    longLine: { t: "한 줄이 너무 김", f: (d) => `${d.no}번 — ${d.len}자(기준 ${d.limit}자). 두 줄로 나눕니다.` },
    wideLine: { t: "한 줄이 김", f: (d) => `${d.no}번 — ${d.len}자(기준 ${d.limit}자).` },
    tooManyLines: { t: "세 줄 이상", f: (d) => `${d.no}번 — ${d.n}줄. 자막은 두 줄까지입니다.` },
    zeroLength: { t: "길이 0", f: (d) => `${d.no}번 — 시작과 끝이 같습니다.` },
    tooShort: { t: "너무 짧은 표시", f: (d) => `${d.no}번 — ${d.dur}초(최소 ${d.min}초).` },
    short: { t: "짧은 표시", f: (d) => `${d.no}번 — ${d.dur}초(권장 ${d.min}초).` },
    veryLong: { t: "너무 긴 표시", f: (d) => `${d.no}번 — ${d.dur}초(최대 ${d.max}초). 한 자막이 너무 오래 남습니다.` },
    longCue: { t: "긴 표시", f: (d) => `${d.no}번 — ${d.dur}초(권장 ${d.max}초 이하).` },
    overlap: { t: "다음 자막 침범", f: (d) => `${d.a}번이 ${d.b}번 시작을 ${d.by}ms 침범합니다.` },
    order: { t: "시간 역순", f: (d) => `${d.b}번 시작이 ${d.a}번보다 앞섭니다.` },
    noGap: { t: "자막이 붙어 있음", f: (d) => `${d.count}곳에서 틈이 0.08초 미만입니다.` },
    repeat: { t: "같은 자막 반복", f: (d) => `${d.a}번과 ${d.b}번이 같은 문장입니다.` },
    unbalanced: { t: "두 줄 균형", f: (d) => `${d.no}번 — ${d.a}자 / ${d.b}자. 짧은 줄이 너무 짧습니다.` },
    empty: { t: "빈 자막", f: (d) => `${d.no}번 — 글자 없이 시간만 있습니다.` },
    edgeSpace: { t: "앞뒤 공백", f: (d) => `${d.no}번 — 줄 앞뒤에 공백이 있습니다.` },
    doubleSpace: { t: "겹공백", f: (d) => `${d.no}번 — 공백이 두 번 이상 있습니다.` },
    ellipsis: { t: "말줄임 반복", f: (d) => `${d.no}번 — 말줄임표가 반복됩니다.` },
    repeatChar: { t: "같은 글자 반복", f: (d) => `${d.no}번 — 같은 글자가 세 번 이상 이어집니다.` },
    jamo: { t: "낱자", f: (d) => `${d.no}번 — 완성되지 않은 자모(ㄱ·ㅋ 등)가 있습니다.` },
    mojibake: { t: "겹낱자", f: (d) => `${d.no}번 — 인코딩이 섞여 글자가 깨졌습니다.` },
    tag: { t: "태그 짝 없음", f: (d) => `${d.no}번 — 여는 태그와 닫는 태그 수가 다릅니다.` },
  },
  en: {
    tooFast: { t: "Far too fast", f: (d) => `Cue ${d.no} — ${d.cps} characters per second (limit ${d.limit}). Gone before it is read.` },
    fast: { t: "A little fast", f: (d) => `Cue ${d.no} — ${d.cps} cps (limit ${d.limit}).` },
    longLine: { t: "Line far too long", f: (d) => `Cue ${d.no} — ${d.len} characters (limit ${d.limit}). Split into two lines.` },
    wideLine: { t: "Line too long", f: (d) => `Cue ${d.no} — ${d.len} characters (limit ${d.limit}).` },
    tooManyLines: { t: "Three lines or more", f: (d) => `Cue ${d.no} — ${d.n} lines. Captions take two.` },
    zeroLength: { t: "Zero length", f: (d) => `Cue ${d.no} — start and end are the same.` },
    tooShort: { t: "Too short on screen", f: (d) => `Cue ${d.no} — ${d.dur}s (minimum ${d.min}s).` },
    short: { t: "Short on screen", f: (d) => `Cue ${d.no} — ${d.dur}s (recommended ${d.min}s).` },
    veryLong: { t: "Far too long on screen", f: (d) => `Cue ${d.no} — ${d.dur}s (maximum ${d.max}s).` },
    longCue: { t: "Long on screen", f: (d) => `Cue ${d.no} — ${d.dur}s (recommended under ${d.max}s).` },
    overlap: { t: "Runs into the next cue", f: (d) => `Cue ${d.a} overlaps the start of cue ${d.b} by ${d.by} ms.` },
    order: { t: "Out of order", f: (d) => `Cue ${d.b} starts before cue ${d.a}.` },
    noGap: { t: "Cues butted together", f: (d) => `${d.count} places with a gap under 0.08 s.` },
    repeat: { t: "Repeated cue", f: (d) => `Cues ${d.a} and ${d.b} hold the same line.` },
    unbalanced: { t: "Unbalanced lines", f: (d) => `Cue ${d.no} — ${d.a} / ${d.b} characters. One line is too short.` },
    empty: { t: "Empty cue", f: (d) => `Cue ${d.no} — time without text.` },
    edgeSpace: { t: "Edge spaces", f: (d) => `Cue ${d.no} — spaces at the start or end of a line.` },
    doubleSpace: { t: "Double space", f: (d) => `Cue ${d.no} — two or more spaces.` },
    ellipsis: { t: "Repeated ellipsis", f: (d) => `Cue ${d.no} — the ellipsis repeats.` },
    repeatChar: { t: "Repeated character", f: (d) => `Cue ${d.no} — one character three or more times.` },
    jamo: { t: "Isolated jamo", f: (d) => `Cue ${d.no} — an unfinished Hangul letter (ㄱ, ㅋ).` },
    mojibake: { t: "Broken characters", f: (d) => `Cue ${d.no} — mixed encodings broke the text.` },
    tag: { t: "Unpaired tag", f: (d) => `Cue ${d.no} — opening and closing tags differ.` },
  },
};

const T = {
  ko: {
    ready: (s) => `자막 ${NF.format(s.cues)}개 · ${NF.format(s.duration)}초 · 실패 ${s.failed} · 확인 ${s.check}`,
    empty: "자막을 기다리는 중입니다.",
    noDoc: "점검할 자막이 없습니다.",
    badFormat: "시간 줄(00:00:01,000 --> 00:00:03,000)을 찾지 못했습니다.",
    band: { ready: "고칠 곳 적음 — 표시된 자막만 보면 됩니다", partial: "고칠 곳 있음 — 순서대로 보세요", poor: "먼저 고칠 자막 많음 — 높은 등급부터" },
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (n) => `${n} / 8 축 통과`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "고칠 자리를 찾지 못했습니다. 남은 것은 사람이 확인할 몫입니다.",
    names: { speed: "읽기 속도", lineLen: "줄 길이", lines: "줄 수", duration: "표시 시간", overlap: "겹침·순서", gap: "자막 사이", balance: "두 줄 균형", hygiene: "문장·표기" },
    short: { speed: "속도", lineLen: "줄길이", lines: "줄수", duration: "시간", overlap: "겹침", gap: "틈", balance: "균형", hygiene: "문장" },
    ev: {
      speed: (v) => `자막 ${v.count}개가 기준보다 빠릅니다`,
      lineLen: (v) => `자막 ${v.count}개의 줄이 깁니다`,
      lines: (v) => `자막 ${v.count}개가 세 줄 이상입니다`,
      duration: (v) => `자막 ${v.count}개의 표시 시간이 기준을 벗어납니다`,
      overlap: (v) => `${v.count}곳이 겹치거나 순서가 어긋납니다`,
      gap: (v) => `틈이 없는 곳 ${v.count}곳`,
      balance: (v) => `자막 ${v.count}개의 두 줄 균형이 무너졌습니다`,
      hygiene: (v) => `문장·표기 ${v.count}건`,
    },
    next: {
      speed: "표시 시간을 늘릴 수 있으면 늘리고, 안 되면 말을 줄이거나 앞뒤 자막으로 나눕니다. 같은 말을 두 번 쓰지 않습니다.",
      lineLen: "의미 단위에서 두 줄로 나눕니다. 한 줄에 한 호흡이 남도록 하고, 조사만 다음 줄로 떼지 않습니다.",
      lines: "세 줄은 읽히지 않습니다. 두 줄로 다시 나누고, 남는 말은 앞뒤 자막으로 옮깁니다.",
      duration: "0.8초보다 짧으면 다음 자막을 밀거나 앞 자막을 당겨 늘립니다. 7초가 넘으면 두 자막으로 나눕니다.",
      overlap: "앞 자막의 끝을 다음 자막 시작 40ms 앞으로 당깁니다. 순서가 뒤바뀐 자막은 시간을 다시 매깁니다.",
      gap: "붙은 자막 사이에 0.08초 이상 틈을 둡니다. 문장이 이어지는 곳은 한 자막으로 합치는 편이 낫습니다.",
      balance: "두 줄의 길이를 비슷하게 맞춥니다. 짧은 줄은 앞줄에서 끌어옵니다.",
      hygiene: "겹공백·앞뒤 공백·말줄임 반복·짝 없는 태그를 지웁니다. 빈 자막은 삭제합니다.",
    },
    findNote: (n) => `${n}건`,
    rhythmNote: (n) => `자막 ${n}개`,
    tableEmpty: "표시할 자막이 없습니다.",
    verdict: { ok: "여유", check: "확인", fail: "고칠 것" },
    fixLost: (v) => `−${v.toFixed(1)}점`,
    fixNote: (n) => `확인 ${n}건`,
    fixEmpty: "고칠 자리가 없습니다. 다음 납품 때 같은 방식으로 다시 점검하세요.",
    fixed: (n) => `고친 자막 ${n}곳을 만들었습니다. 「고친 자막 내려받기」로 저장하세요.`,
    nothingToFix: "고칠 것이 없습니다.",
    savedSrt: "고친 자막 파일을 만들었습니다.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`${s.format.toUpperCase()} 자막 ${NF.format(s.cues)}개(${NF.format(s.duration)}초)를 규칙 ${r.ruleDate} 기준 여덟 축으로 점검했습니다. 판정 언어는 ${r.lang === "en" ? "영어" : "한국어"}입니다.`);
      lines.push(`점수는 ${r.score.toFixed(1)}점(${r.grade})입니다. 점수는 고칠 자리의 수준별 감점 합이며, 발화·번역의 정확성 판정이 아닙니다.`);
      const failed = AXES.filter((a) => r.axes[a.key].score < a.max * 0.9).map((a) => T.ko.names[a.key]);
      if (failed.length) lines.push(`기준을 넘긴 축은 ${failed.join(", ")}입니다.`);
      else lines.push("여덟 축 모두 기준 안에 있습니다.");
      lines.push(`가장 빠른 자막은 초당 ${s.maxCps}자, 평균 ${s.avgCps}자입니다. 빠른 자막 ${s.overSpeed}개, 겹침 ${s.overlaps}곳, 짧은 표시 ${s.tooShort}개, 세 줄 ${s.threeLines}개입니다.`);
      for (const f of r.findings.slice(0, 3)) {
        const c = (codes.ko[f.code] || { t: f.code, f: () => "" });
        lines.push(`${c.t} — ${c.f(f.data)} 해당 자막: ${f.cues.length ? f.cues.join(", ") : "표 밖"}.`);
      }
      lines.push("이 도구는 자막이 발화와 맞는지, 번역이 정확한지, 성우가 그 속도로 읽는지 판정하지 않습니다. 고친 자막은 원본과 따로 저장하세요.");
      return lines;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown 파일을 만들었습니다.",
    savedCsv: "CSV 파일을 만들었습니다.",
    fileError: "파일을 읽지 못했습니다. SRT·VTT 파일인지 확인해 주세요.",
    fileBig: "파일이 2MB를 넘습니다. 영상 단위로 나눠 주세요.",
    fileOk: (n) => `${n}개 파일을 읽었습니다.`,
    tableHead: ["번호", "시작", "끝", "초", "글자", "CPS", "줄", "판정"],
  },
  en: {
    ready: (s) => `${NF.format(s.cues)} cues · ${NF.format(s.duration)}s · fail ${s.failed} · check ${s.check}`,
    empty: "Waiting for subtitles.",
    noDoc: "No subtitles to check.",
    badFormat: "No time line found (00:00:01,000 --> 00:00:03,000).",
    band: { ready: "Few places to fix — read the marked cues", partial: "Some places to fix — go in order", poor: "Many places to fix — start with high" },
    scoreNote: (v) => `rules ${v}`,
    axesNote: (n) => `${n} / 8 axes clear`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing to fix. What remains is for a person to check.",
    names: { speed: "Reading speed", lineLen: "Line length", lines: "Line count", duration: "Time on screen", overlap: "Overlap and order", gap: "Between cues", balance: "Line balance", hygiene: "Text and markup" },
    short: { speed: "Speed", lineLen: "Length", lines: "Lines", duration: "Time", overlap: "Overlap", gap: "Gaps", balance: "Balance", hygiene: "Text" },
    ev: {
      speed: (v) => `${v.count} cues run faster than the limit`,
      lineLen: (v) => `${v.count} cues have a long line`,
      lines: (v) => `${v.count} cues hold three lines or more`,
      duration: (v) => `${v.count} cues sit outside the time limits`,
      overlap: (v) => `${v.count} places overlap or run out of order`,
      gap: (v) => `${v.count} places with no gap`,
      balance: (v) => `${v.count} cues have unbalanced lines`,
      hygiene: (v) => `${v.count} text or markup issues`,
    },
    next: {
      speed: "Lengthen the time when you can; otherwise cut words or split across cues. Do not say the same thing twice.",
      lineLen: "Split at a meaning boundary into two lines. Keep one breath per line and do not strand a particle.",
      lines: "Three lines do not get read. Split into two and move the rest to neighbouring cues.",
      duration: "Under 0.8 s, borrow time from the next cue or the one before. Over 7 s, split into two cues.",
      overlap: "Pull the earlier end to 40 ms before the next start. Re-time cues that run out of order.",
      gap: "Leave at least 0.08 s between butted cues, or merge them when the sentence continues.",
      balance: "Make the two lines similar in length and pull words up from the short line.",
      hygiene: "Remove edge and double spaces, repeated ellipses and unpaired tags. Delete empty cues.",
    },
    findNote: (n) => `${n}`,
    rhythmNote: (n) => `${n} cues`,
    tableEmpty: "No cues to show.",
    verdict: { ok: "Clear", check: "Check", fail: "Fix" },
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    fixNote: (n) => `${n} to check`,
    fixEmpty: "Nothing to fix. Run the same review on the next delivery.",
    fixed: (n) => `Prepared a fixed copy with ${n} changes. Use “Download fixed subtitles” to save it.`,
    nothingToFix: "Nothing to fix.",
    savedSrt: "Fixed subtitle file created.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`Checked ${NF.format(s.cues)} ${s.format.toUpperCase()} cues (${NF.format(s.duration)} s) against eight axes, rules ${r.ruleDate}. Judging language: ${r.lang === "en" ? "English" : "Korean"}.`);
      lines.push(`Score ${r.score.toFixed(1)} (${r.grade}). The score sums deductions per finding; it is not a verdict on speech or translation.`);
      const failed = AXES.filter((a) => r.axes[a.key].score < a.max * 0.9).map((a) => T.en.names[a.key]);
      if (failed.length) lines.push(`Axes above the line: ${failed.join(", ")}.`);
      else lines.push("All eight axes are within their lines.");
      lines.push(`Fastest cue ${s.maxCps} cps, average ${s.avgCps}. Fast cues ${s.overSpeed}, overlaps ${s.overlaps}, short cues ${s.tooShort}, three-line cues ${s.threeLines}.`);
      for (const f of r.findings.slice(0, 3)) {
        const c = (codes.en[f.code] || { t: f.code, f: () => "" });
        lines.push(`${c.t} — ${c.f(f.data)} Cues: ${f.cues.length ? f.cues.join(", ") : "outside the table"}.`);
      }
      lines.push("This tool cannot tell whether the text matches the speech, whether the translation is right, or how fast the voice reads. Keep the fixed copy apart from the original.");
      return lines;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it.",
    savedMd: "Markdown file created.",
    savedCsv: "CSV file created.",
    fileError: "Could not read the file. Choose an SRT or VTT file.",
    fileBig: "The file is over 2 MB. Split it by video.",
    fileOk: (n) => `Read ${n} file(s).`,
    tableHead: ["No.", "Start", "End", "Sec", "Chars", "CPS", "Lines", "Verdict"],
  },
};

const t = T[LANG];

function useSample(kind) {
  $("#sub-text").value = sample(kind, LANG);
  run();
}

function run() {
  const text = $("#sub-text").value;
  fixed = null;
  if (!text.trim()) {
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    return;
  }
  state = analyze(text, { lang: LANG });
  render();
}

const sevCount = (r, sev) => r.findings.filter((f) => f.severity === sev).length;

function renderEmpty() {
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#gate").textContent = t.noDoc;
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  $("#axis-bars").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#rhythm-body").innerHTML = "";
  $("#cue-table tbody").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  $("#rhythm-note").textContent = "—";
  $("#axes-note").textContent = "—";
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    renderEmpty();
    if (r && r.error === "format") $("#input-status").textContent = t.badFormat;
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const pass = AXES.filter((a) => r.axes[a.key].score >= a.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(pass);
  $("#c-high").textContent = String(sevCount(r, "high"));
  $("#c-med").textContent = String(sevCount(r, "med"));
  $("#c-low").textContent = String(sevCount(r, "low"));

  renderAxes(r);
  renderFindings(r);
  renderRhythm(r);
  renderCues(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const a of AXES) {
    const v = r.axes[a.key];
    const row = document.createElement("div");
    row.className = "axis";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.names[a.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v.score / a.max) * 100))}%`;
    row.dataset.on = v.score >= a.max * 0.9 ? "1" : "0";
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = v.score.toFixed(1);
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "hint";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const c = (codes[LANG][f.code] || { t: f.code, f: () => "" });
    const li = document.createElement("li");
    li.className = "finding";
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.textContent = c.t;
    const where = document.createElement("span");
    where.className = "finding__line";
    where.textContent = f.cues.length ? (EN ? `cue ${f.cues.join(", ")}` : `자막 ${f.cues.join(", ")}`) : (EN ? "outside" : "표 밖");
    head.append(h, where);
    const text = document.createElement("p");
    text.textContent = c.f({ ...f.data, count: f.count });
    body.append(head, text);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRhythm(r) {
  const box = $("#rhythm-body");
  box.innerHTML = "";
  const total = Math.max(1, r.stats.duration * 1000);
  for (const c of r.cues) {
    const bar = document.createElement("span");
    bar.className = "ruler__cue";
    bar.dataset.k = c.verdict;
    const left = (c.start / total) * 100;
    const width = Math.max(0.6, ((c.end - c.start) / total) * 100);
    bar.style.left = `${left}%`;
    bar.style.width = `${width}%`;
    bar.title = `${c.no}. ${c.start && fmtTime(c.start)}–${fmtTime(c.end)} · ${c.cps} CPS`;
    if (width > 3) bar.textContent = String(c.no);
    box.appendChild(bar);
  }
  $("#rhythm-note").textContent = t.rhythmNote(r.cues.length);
  $("#k-cues").textContent = NF.format(r.stats.cues);
  $("#k-dur").textContent = NF.format(r.stats.duration);
  $("#k-max").textContent = String(r.stats.maxCps);
  $("#k-over").textContent = String(r.stats.overlaps);
}

function renderCues(r) {
  const tb = $("#cue-table tbody");
  tb.innerHTML = "";
  const th = $$("#cue-table thead th");
  t.tableHead.forEach((label, i) => { if (th[i]) th[i].textContent = label; });
  if (!r.cues.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.textContent = t.tableEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const c of r.cues) {
    const tr = document.createElement("tr");
    const no = document.createElement("th");
    no.scope = "row";
    no.textContent = String(c.no);
    tr.appendChild(no);
    for (const v of [fmtTime(c.start), fmtTime(c.end), String(c.dur), String(c.chars), String(c.cps), String(c.nLines)]) {
      const td = document.createElement("td");
      td.textContent = v;
      tr.appendChild(td);
    }
    const st = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    chip.dataset.k = c.verdict;
    chip.textContent = t.verdict[c.verdict];
    st.appendChild(chip);
    tr.appendChild(st);
    tb.appendChild(tr);
  }
}

function lost(score, max) {
  return Math.round((max - score) * 10) / 10;
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((a) => ({ a, lost: lost(r.axes[a.key].score, a.max) })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ a, lost: v }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = t.names[a.key];
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(v);
    const ev = document.createElement("p");
    ev.className = "fixcard__ev";
    ev.textContent = t.ev[a.key](r.axes[a.key]);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[a.key];
    card.append(num, h, lostEl, ev, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const c = (codes[LANG][f.code] || { t: f.code, f: () => "" });
    const li = document.createElement("li");
    li.textContent = `${c.t} — ${c.f({ ...f.data, count: f.count })}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#sub-text").value = "";
    state = null;
    fixed = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#sub-text").focus();
  });
  $("#sample-busy").addEventListener("click", () => useSample("busy"));
  $("#sample-busy-2").addEventListener("click", () => useSample("busy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      $("#sub-text").value = await file.text();
      $("#input-status").textContent = t.fileOk(1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Subtitle specification review" : "자막 규격 점검"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("captioncheck-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("captioncheck-cues.csv", toCsv(state, LANG), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#export-srt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    if (!fixed) fixed = fix($("#sub-text").value, { lang: LANG });
    if (!fixed.ok) return;
    if (!fixed.changed) {
      $("#report-status").textContent = t.nothingToFix;
      return;
    }
    download("captioncheck-fixed.srt", fixed.text, "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedSrt;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("busy");
