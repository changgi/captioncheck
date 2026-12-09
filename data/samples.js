/*!
 * samples.js — 표본 자막 (가상 기관 「한빛시 기록원」 소개 영상, 합성 대본)
 */

export const BUSY_KO = `1
00:00:00,500 --> 00:00:03,000
한빛시 기록원은 1987년에 문을 열었습니다

2
00:00:03,000 --> 00:00:03,400
기록은 시민의 기억입니다

3
00:00:03,500 --> 00:00:12,000
우리는 매일 수천 건의 기록을 받아
정리하고, 보존하고, 다시 꺼내 쓸 수 있게
만드는 일을 합니다

4
00:00:11,500 --> 00:00:14,000
이 일에는 사람이 필요합니다

5
00:00:14,000 --> 00:00:15,000
그

6
00:00:15,000 --> 00:00:16,200
사람은  판단하고

7
00:00:16,200 --> 00:00:19,000
기계는 반복합니다 ..........

8
00:00:19,000 --> 00:00:22,000
우리 기록원은 올해부터 인공지능을 함께 씁니다

9
00:00:22,000 --> 00:00:24,500
정리된 기록은
시민 누구나 열람할 수 있고 다음 세대가 다시 읽을 수 있습니다

10
00:00:24,500 --> 00:00:24,900


11
00:00:24,900 --> 00:00:27,000
<i>함께 만들어 갑니다

12
00:00:27,000 --> 00:00:28,000
ㅋㅋㅋㅋㅋㅋ

13
00:00:28,000 --> 00:00:31,000
문의는 기록원 누리집으로

14
00:00:31,000 --> 00:00:33,000
감사합니다
`;

export const CLEAN_KO = `1
00:00:00,500 --> 00:00:03,000
한빛시 기록원은 1987년 개관

2
00:00:03,200 --> 00:00:05,400
기록은 시민의 기억입니다

3
00:00:05,600 --> 00:00:08,200
매일 수천 건의 기록을 받아
정리하고 보존합니다

4
00:00:08,400 --> 00:00:10,600
다시 꺼내 쓸 수 있게 만드는 일

5
00:00:10,800 --> 00:00:13,200
이 일에는 사람이 필요합니다

6
00:00:13,400 --> 00:00:15,800
사람은 판단하고
기계는 반복합니다

7
00:00:16,000 --> 00:00:18,400
올해부터는 인공지능을 함께 씁니다

8
00:00:18,600 --> 00:00:21,000
시민 누구나 열람할 수 있습니다

9
00:00:21,200 --> 00:00:23,400
다음 세대가 다시 읽을 기록

10
00:00:23,600 --> 00:00:26,000
감사합니다
`;

export const BUSY_EN = `1
00:00:00,500 --> 00:00:03,000
The Hanbit City Archives opened its doors in 1987

2
00:00:03,000 --> 00:00:03,400
Records are the memory of a city

3
00:00:03,500 --> 00:00:12,000
Every day we receive thousands of records
we arrange them, keep them, and make them
readable again

4
00:00:11,500 --> 00:00:14,000
This work needs people

5
00:00:14,000 --> 00:00:15,000
So

6
00:00:15,000 --> 00:00:16,200
people  judge

7
00:00:16,200 --> 00:00:19,000
machines repeat ..........

8
00:00:19,000 --> 00:00:22,000
From this year we work with artificial intelligence

9
00:00:22,000 --> 00:00:24,500
Arranged records
can be read by anyone and read again by the next generation

10
00:00:24,500 --> 00:00:24,900


11
00:00:24,900 --> 00:00:27,000
<i>We make it together

12
00:00:27,000 --> 00:00:28,000
haaahahaha

13
00:00:28,000 --> 00:00:31,000
Ask at the archives website

14
00:00:31,000 --> 00:00:33,000
Thank you
`;

export const CLEAN_EN = `1
00:00:00,500 --> 00:00:03,000
Hanbit City Archives opened in 1987

2
00:00:03,200 --> 00:00:05,400
Records are the memory of a city

3
00:00:05,600 --> 00:00:08,200
Every day we receive records
and arrange them

4
00:00:08,400 --> 00:00:10,600
We keep them readable for years

5
00:00:10,800 --> 00:00:13,200
This work needs people

6
00:00:13,400 --> 00:00:15,800
People judge
machines repeat

7
00:00:16,000 --> 00:00:18,400
Now we work with artificial intelligence

8
00:00:18,600 --> 00:00:21,000
Anyone can read the records

9
00:00:21,200 --> 00:00:23,400
Records for the next generation

10
00:00:23,600 --> 00:00:26,000
Thank you
`;

export function sample(kind, lang = "ko") {
  if (lang === "en") return kind === "clean" ? CLEAN_EN : BUSY_EN;
  return kind === "clean" ? CLEAN_KO : BUSY_KO;
}
