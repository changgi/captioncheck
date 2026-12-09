import { describe, it, expect } from "vitest";
import {
  parseTime, fmtTime, parseSubs, measure, cpsOf, analyze, fix, splitLine, toCsv, gradeOf, AXES, LIMITS,
} from "../assets/captioncheck.js";
import { sample } from "../data/samples.js";

const SRT = `1
00:00:01,000 --> 00:00:03,000
첫 번째 자막입니다

2
00:00:03,200 --> 00:00:05,400
두 번째 자막입니다
`;

const VTT = `WEBVTT

1
00:00:01.000 --> 00:00:03.000 align:start
First cue

00:00:03.200 --> 00:00:05.400
Second cue
`;

describe("시간", () => {
  it("SRT·VTT 표기", () => {
    expect(parseTime("00:00:01,500")).toBe(1500);
    expect(parseTime("01:02:03,004")).toBe(3723004);
    expect(parseTime("02:03.500")).toBe(123500);
    expect(parseTime("99:99,000")).toBe(null);
  });
  it("되돌려 쓰기", () => {
    expect(fmtTime(3723004)).toBe("01:02:03,004");
    expect(fmtTime(1500, ".")).toBe("00:00:01.500");
  });
});

describe("파싱", () => {
  it("SRT 두 건", () => {
    const p = parseSubs(SRT);
    expect(p.ok).toBe(true);
    expect(p.format).toBe("srt");
    expect(p.cues.length).toBe(2);
    expect(p.cues[1].lines).toEqual(["두 번째 자막입니다"]);
  });
  it("WebVTT 설정 줄", () => {
    const p = parseSubs(VTT);
    expect(p.format).toBe("vtt");
    expect(p.cues.length).toBe(2);
    expect(p.cues[0].lines).toEqual(["First cue"]);
  });
  it("빈 입력·형식 오류", () => {
    expect(parseSubs("").ok).toBe(false);
    expect(parseSubs("그냥 문장").ok).toBe(false);
  });
});

describe("지표", () => {
  it("초당 글자수 (공백 제외)", () => {
    const c = { no: 1, start: 0, end: 2000, lines: ["가나다 라마"] };
    expect(cpsOf(c)).toBe(2.5);
    const m = measure(c, "ko");
    expect(m.dur).toBe(2);
    expect(m.chars).toBe(5);
    expect(m.maxLine).toBe(6);
  });
});

describe("점검", () => {
  it("표본 — 손볼 자막 29.2 F", () => {
    const r = analyze(sample("busy", "ko"), { lang: "ko" });
    expect(r.score).toBe(29.2);
    expect(r.grade).toBe("F");
    expect(r.stats.cues).toBe(14);
    expect(r.stats.maxCps).toBe(27.5);
    expect(r.stats.overlaps).toBe(1);
    expect(r.stats.threeLines).toBe(1);
    expect(r.findings.map((f) => f.code)).toContain("empty");
    expect(r.findings.map((f) => f.code)).toContain("tooFast"); 
    expect(r.findings.find((f) => f.code === "noGap").count).toBe(11);
  });
  it("표본 — 정리된 자막 100.0 A+", () => {
    const r = analyze(sample("clean", "ko"), { lang: "ko" });
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.stats.ok).toBe(10);
  });
  it("영문 표본 (한도 15 CPS·42자)", () => {
    expect(analyze(sample("busy", "en"), { lang: "en" }).score).toBe(21.2);
    expect(analyze(sample("clean", "en"), { lang: "en" }).score).toBe(100);
    expect(LIMITS.cps.en).toBe(15);
  });
  it("겹침·0길이·역순", () => {
    const r = analyze(`1
00:00:01,000 --> 00:00:03,000
가나다라마바사

2
00:00:02,000 --> 00:00:02,000
아자차카타파하
`, { lang: "ko" });
    const codes = r.findings.map((f) => f.code);
    expect(codes).toContain("overlap");
    expect(codes).toContain("zeroLength");
    expect(r.stats.overlaps).toBe(1);
  });
  it("세 줄·긴 줄·빠른 자막", () => {
    const r = analyze(`1
00:00:01,000 --> 00:00:02,000
가나다라마바사
아자차카타파하
자차카타파하가
`, { lang: "ko" });
    const codes = r.findings.map((f) => f.code);
    expect(codes).toContain("tooManyLines");
    expect(codes.some((c) => c === "fast" || c === "tooFast")).toBe(true);
  });
  it("문장부호·태그·겹낱자", () => {
    const r = analyze(`1
00:00:01,000 --> 00:00:03,000
<i>열린 태그 ..........

2
00:00:03,200 --> 00:00:05,000
ㅋㅋㅋㅋㅋ
`, { lang: "ko" });
    const codes = r.findings.map((f) => f.code);
    expect(codes).toContain("tag");
    expect(codes).toContain("ellipsis");
    expect(codes).toContain("repeatChar");
  });
  it("축 여덟 개의 합이 100", () => {
    expect(AXES.reduce((a, x) => a + x.max, 0)).toBe(100);
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(29.2)).toBe("F");
  });
});

describe("고치기", () => {
  it("세 줄을 두 줄로, 빈 자막을 버리고, 겹침을 없앤다", () => {
    const fx = fix(sample("busy", "ko"), { lang: "ko" });
    expect(fx.ok).toBe(true);
    expect(fx.cues).toBe(13);
    expect(fx.dropped).toBe(1);
    const after = analyze(fx.text, { lang: "ko" });
    expect(after.score).toBe(44);
    expect(after.stats.overlaps).toBe(0);
    expect(Math.max(...after.cues.map((c) => c.nLines))).toBe(2);
  });
  it("같은 입력이면 같은 결과 — 원본은 그대로", () => {
    const src = sample("busy", "ko");
    const a = fix(src, { lang: "ko" });
    const b = fix(src, { lang: "ko" });
    expect(a.text).toBe(b.text);
    expect(a.text).not.toBe(src);
    expect(src.startsWith("1\n00:00:00,500 --> 00:00:03,000")).toBe(true);
  });
  it("줄 나누기는 한도를 넘지 않게 나눈다", () => {
    const parts = splitLine("가나다라마바사 아자차카타파하 가나다라마바사", 10);
    expect(parts.every((p) => [...p].length <= 10)).toBe(true);
    expect(parts.length).toBe(3);
  });
});

describe("내보내기", () => {
  it("CSV에 CPS와 판정", () => {
    const r = analyze(sample("busy", "ko"), { lang: "ko" });
    const csv = toCsv(r, "ko");
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv.split("\r\n")[0]).toContain("CPS");
    expect(csv).toContain("fail");
    expect(csv.split("\r\n").length).toBeGreaterThan(14);
  });
});
