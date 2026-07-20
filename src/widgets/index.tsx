import { declareIndexPlugin, ReactRNPlugin } from '@remnote/plugin-sdk';
import '../style.css';
import '../index.css';

// ─────────────────────────────────────────────
// 성경 구절 삽입 플러그인 (RemNote) v0.1
// 블록에 "마 1:1-3" 쓰고 → 명령 실행 → 해당 절들을 참조로 삽입
//   성경 한글 = 개역개정(한글 태그),  성경 영어 = ESV(영어 태그)
// ─────────────────────────────────────────────

// [한글이름, 영어이름, ...별칭]
const BOOK_DATA: string[][] = [
  ['창세기', 'Genesis', '창', 'gen', 'gn'],
  ['출애굽기', 'Exodus', '출', 'exodus', 'exo', 'ex'],
  ['레위기', 'Leviticus', '레', 'lev', 'lv'],
  ['민수기', 'Numbers', '민', 'num', 'nm'],
  ['신명기', 'Deuteronomy', '신', 'deut', 'dt'],
  ['여호수아', 'Joshua', '수', 'josh', 'jos'],
  ['사사기', 'Judges', '삿', 'judg', 'jdg'],
  ['룻기', 'Ruth', '룻', 'ruth', 'ru'],
  ['사무엘상', '1 Samuel', '삼상', '1samuel', '1sam', '1sa'],
  ['사무엘하', '2 Samuel', '삼하', '2samuel', '2sam', '2sa'],
  ['열왕기상', '1 Kings', '왕상', '1kings', '1kgs', '1ki'],
  ['열왕기하', '2 Kings', '왕하', '2kings', '2kgs', '2ki'],
  ['역대상', '1 Chronicles', '대상', '1chronicles', '1chr', '1ch'],
  ['역대하', '2 Chronicles', '대하', '2chronicles', '2chr', '2ch'],
  ['에스라', 'Ezra', '스', 'ezra', 'ezr'],
  ['느헤미야', 'Nehemiah', '느', 'nehemiah', 'neh'],
  ['에스더', 'Esther', '에', 'esther', 'est'],
  ['욥기', 'Job', '욥', 'job'],
  ['시편', 'Psalm', '시', 'psalm', 'psalms', 'ps'],
  ['잠언', 'Proverbs', '잠', 'proverbs', 'prov', 'pr'],
  ['전도서', 'Ecclesiastes', '전', 'ecclesiastes', 'eccl', 'ecc'],
  ['아가', 'Song of Solomon', '아', 'songofsolomon', 'song', 'sos'],
  ['이사야', 'Isaiah', '사', 'isaiah', 'isa', 'is'],
  ['예레미야', 'Jeremiah', '렘', 'jeremiah', 'jer', 'jr'],
  ['예레미야애가', 'Lamentations', '애', 'lamentations', 'lam'],
  ['에스겔', 'Ezekiel', '겔', 'ezekiel', 'ezek', 'eze'],
  ['다니엘', 'Daniel', '단', 'daniel', 'dan', 'dn'],
  ['호세아', 'Hosea', '호', 'hosea', 'hos'],
  ['요엘', 'Joel', '욜', 'joel', 'jl'],
  ['아모스', 'Amos', '암', 'amos', 'am'],
  ['오바댜', 'Obadiah', '옵', 'obadiah', 'obad', 'ob'],
  ['요나', 'Jonah', '욘', 'jonah', 'jon'],
  ['미가', 'Micah', '미', 'micah', 'mic'],
  ['나훔', 'Nahum', '나', 'nahum', 'nah'],
  ['하박국', 'Habakkuk', '합', 'habakkuk', 'hab'],
  ['스바냐', 'Zephaniah', '습', 'zephaniah', 'zeph', 'zep'],
  ['학개', 'Haggai', '학', 'haggai', 'hag'],
  ['스가랴', 'Zechariah', '슥', 'zechariah', 'zech', 'zec'],
  ['말라기', 'Malachi', '말', 'malachi', 'mal'],
  ['마태복음', 'Matthew', '마', '마태', 'matthew', 'matt', 'mt'],
  ['마가복음', 'Mark', '막', '마가', 'mark', 'mk'],
  ['누가복음', 'Luke', '눅', '누가', 'luke', 'lk'],
  ['요한복음', 'John', '요', '요한', 'john', 'jn'],
  ['사도행전', 'Acts', '행', '사도', 'acts', 'ac'],
  ['로마서', 'Romans', '롬', '로마', 'romans', 'rom', 'ro'],
  ['고린도전서', '1 Corinthians', '고전', '1corinthians', '1cor', '1co'],
  ['고린도후서', '2 Corinthians', '고후', '2corinthians', '2cor', '2co'],
  ['갈라디아서', 'Galatians', '갈', 'galatians', 'gal'],
  ['에베소서', 'Ephesians', '엡', 'ephesians', 'eph'],
  ['빌립보서', 'Philippians', '빌', 'philippians', 'phil', 'php'],
  ['골로새서', 'Colossians', '골', 'colossians', 'col'],
  ['데살로니가전서', '1 Thessalonians', '살전', '1thessalonians', '1thess', '1th'],
  ['데살로니가후서', '2 Thessalonians', '살후', '2thessalonians', '2thess', '2th'],
  ['디모데전서', '1 Timothy', '딤전', '1timothy', '1tim', '1ti'],
  ['디모데후서', '2 Timothy', '딤후', '2timothy', '2tim', '2ti'],
  ['디도서', 'Titus', '딛', 'titus', 'tit'],
  ['빌레몬서', 'Philemon', '몬', 'philemon', 'phm'],
  ['히브리서', 'Hebrews', '히', 'hebrews', 'heb'],
  ['야고보서', 'James', '약', 'james', 'jas'],
  ['베드로전서', '1 Peter', '벧전', '1peter', '1pet', '1pe'],
  ['베드로후서', '2 Peter', '벧후', '2peter', '2pet', '2pe'],
  ['요한일서', '1 John', '요일', '1john', '1jn'],
  ['요한이서', '2 John', '요이', '2john', '2jn'],
  ['요한삼서', '3 John', '요삼', '3john', '3jn'],
  ['유다서', 'Jude', '유', 'jude', 'jud'],
  ['요한계시록', 'Revelation', '계', '계시록', 'revelation', 'rev', 're'],
];

function normBook(s: string): string {
  return s.replace(/\s+/g, '').toLowerCase();
}

const LOOKUP: Record<string, { ko: string; en: string }> = {};
for (const row of BOOK_DATA) {
  const entry = { ko: row[0], en: row[1] };
  LOOKUP[normBook(row[0])] = entry;
  LOOKUP[normBook(row[1])] = entry;
  for (let i = 2; i < row.length; i++) LOOKUP[normBook(row[i])] = entry;
}

function parseRef(text: string): { book?: { ko: string; en: string }; ch?: number; verses?: number[]; displayBook?: string; error?: string } | null {
  const m = text.match(/([1-3]?\s?[A-Za-z가-힣]+)\s*(\d+)\s*:\s*(\d+)(?:\s*[-~]\s*(\d+))?/);
  if (!m) return null;
  const book = LOOKUP[normBook(m[1])];
  if (!book) return { error: `모르는 책이름: "${m[1].trim()}"` };
  const ch = parseInt(m[2]);
  const v1 = parseInt(m[3]);
  const v2 = m[4] ? parseInt(m[4]) : v1;
  const verses: number[] = [];
  for (let v = v1; v <= v2; v++) verses.push(v);
  // 라벨용 표시이름 = 친 언어에 맞춤 (영어로 쳤으면 영어, 한글이면 한글)
  const displayBook = /[A-Za-z]/.test(m[1]) ? book.en : book.ko;
  return { book, ch, verses, displayBook };
}

// 장 범위 파싱: "마태복음 1-3" / "마 1-3장" / "마태복음 3장"
function parseChapterRef(text: string): { book?: { ko: string; en: string }; chapters?: number[]; displayBook?: string; error?: string } | null {
  const m = text.match(/([1-3]?\s?[A-Za-z가-힣]+)\s*(\d+)\s*장?\s*(?:[-~]\s*(\d+)\s*장?)?/);
  if (!m) return null;
  const book = LOOKUP[normBook(m[1])];
  if (!book) return { error: `모르는 책이름: "${m[1].trim()}"` };
  const c1 = parseInt(m[2]);
  const c2 = m[3] ? parseInt(m[3]) : c1;
  const chapters: number[] = [];
  for (let c = c1; c <= c2; c++) chapters.push(c);
  const displayBook = /[A-Za-z]/.test(m[1]) ? book.en : book.ko;
  return { book, chapters, displayBook };
}

function richTextToString(rt: any): string {
  if (!rt) return '';
  if (typeof rt === 'string') return rt;
  if (Array.isArray(rt)) {
    return rt.map((e: any) => (typeof e === 'string' ? e : e && e.text ? e.text : '')).join('');
  }
  return '';
}

async function insertVerses(plugin: ReactRNPlugin, lang: 'ko' | 'en') {
  const rem = await plugin.focus.getFocusedRem();
  if (!rem) {
    await plugin.app.toast('현재 블록을 못 찾았어요');
    return;
  }
  const raw = richTextToString((rem as any).text);
  const parsed = parseRef(raw);
  if (!parsed) {
    await plugin.app.toast('참조를 못 읽었어요. 예: "마 1:1-3"');
    return;
  }
  if (parsed.error) {
    await plugin.app.toast(parsed.error);
    return;
  }
  const bookName = lang === 'ko' ? parsed.book!.ko : parsed.book!.en;
  const verseRems: any[] = [];
  const missing: string[] = [];
  for (const v of parsed.verses!) {
    const tagName = `${bookName} ${parsed.ch}:${v}`;
    const tagRem = await plugin.rem.findByName([tagName], null);
    if (!tagRem) {
      missing.push(tagName + '(태그없음)');
      continue;
    }
    const tagged = await tagRem.taggedRem();
    if (tagged && tagged.length) verseRems.push(tagged[0]);
    else missing.push(tagName + '(태그만)');
  }
  if (verseRems.length === 0) {
    await plugin.app.toast('구절을 못 찾음: ' + missing.join(', '));
    return;
  }
  // 여러 절을 한 블록에 참조로 삽입
  let builder = plugin.richText.rem(verseRems[0]);
  for (let i = 1; i < verseRems.length; i++) {
    builder = builder.text(' ').rem(verseRems[i]);
  }
  const richText = await builder.value();
  await rem.setText(richText);
  if (missing.length) await plugin.app.toast('일부 못 찾음: ' + missing.join(', '));
}

// 3버전 다 참조 — 공유 태그("마태복음 1:1")에 달린 절 전부 참조 → 3버전 다 배지
async function insertVersesAll(plugin: ReactRNPlugin) {
  const rem = await plugin.focus.getFocusedRem();
  if (!rem) {
    await plugin.app.toast('현재 블록을 못 찾았어요');
    return;
  }
  const raw = richTextToString((rem as any).text);
  const parsed = parseRef(raw);
  if (!parsed) {
    await plugin.app.toast('참조를 못 읽었어요. 예: "마 1:1-3"');
    return;
  }
  if (parsed.error) {
    await plugin.app.toast(parsed.error);
    return;
  }
  const bookName = parsed.book!.ko; // 3버전 공유 태그는 한글 기준
  const allRems: any[] = [];
  const missing: string[] = [];
  for (const v of parsed.verses!) {
    const tagName = `${bookName} ${parsed.ch}:${v}`;
    const tagRem = await plugin.rem.findByName([tagName], null);
    if (!tagRem) {
      missing.push(tagName);
      continue;
    }
    const tagged = await tagRem.taggedRem();
    if (tagged && tagged.length) {
      for (const t of tagged) allRems.push(t);
    } else missing.push(tagName);
  }
  if (allRems.length === 0) {
    await plugin.app.toast('구절을 못 찾음: ' + missing.join(', '));
    return;
  }
  let builder = plugin.richText.rem(allRems[0]);
  for (let i = 1; i < allRems.length; i++) builder = builder.newline().rem(allRems[i]);
  await rem.setText(await builder.value());
  if (missing.length) await plugin.app.toast('일부 못 찾음: ' + missing.join(', '));
}

// 링크 모드 (Logseq식) — "범위 Rem"을 만들어 그 안에 3버전 절을 참조(→ 각 절에 배지!),
// 노트엔 그 범위 Rem으로 가는 컴팩트 링크만. → 컴팩트 + 배지 둘 다.
async function insertLinks(plugin: ReactRNPlugin) {
  const rem = await plugin.focus.getFocusedRem();
  if (!rem) {
    await plugin.app.toast('현재 블록을 못 찾았어요');
    return;
  }
  const raw = richTextToString((rem as any).text);
  const parsed = parseRef(raw);
  if (!parsed) {
    await plugin.app.toast('참조를 못 읽었어요. 예: "마 1:1-3"');
    return;
  }
  if (parsed.error) {
    await plugin.app.toast(parsed.error);
    return;
  }
  const bookName = parsed.book!.ko; // 절 검색용(공유 태그는 한글)
  const dispBook = parsed.displayBook!; // 라벨 표시용(친 언어)
  const verses = parsed.verses!;
  const v1 = verses[0];
  const vN = verses[verses.length - 1];
  const label = verses.length > 1 ? `${dispBook} ${parsed.ch}:${v1}-${vN}` : `${dispBook} ${parsed.ch}:${v1}`;

  // 3버전 절 모으기 (공유 태그의 taggedRem)
  const allRems: any[] = [];
  const missing: string[] = [];
  for (const v of verses) {
    const tagRem = await plugin.rem.findByName([`${bookName} ${parsed.ch}:${v}`], null);
    if (tagRem) {
      const tagged = await tagRem.taggedRem();
      if (tagged && tagged.length) for (const t of tagged) allRems.push(t);
      else missing.push(`${bookName} ${parsed.ch}:${v}`);
    } else missing.push(`${bookName} ${parsed.ch}:${v}`);
  }
  if (allRems.length === 0) {
    await plugin.app.toast('구절을 못 찾음: ' + missing.join(', '));
    return;
  }

  // 범위 Rem 만들기 (라벨에 "📎" 붙여 절 태그와 안 겹치게)
  const rangeRem = await plugin.rem.createRem();
  if (!rangeRem) {
    await plugin.app.toast('범위 Rem 생성 실패');
    return;
  }
  await rangeRem.setText(['📎 ' + label]);
  await rangeRem.setParent(null); // 최상위 문서로
  // 절들을 자식으로 참조 → 각 절에 배지
  for (const vr of allRems) {
    const child = await plugin.rem.createRem();
    if (!child) continue;
    await child.setParent(rangeRem);
    await child.setText(await plugin.richText.rem(vr).value());
  }

  // 노트엔 범위 Rem으로 가는 컴팩트 링크
  await rem.setText(await plugin.richText.rem(rangeRem).value());
  if (missing.length) await plugin.app.toast('일부 못 찾음: ' + missing.join(', '));
}

// 조상(부모·할아버지…)을 타고 올라가며 버전명(개역/ESV/BSB) 포함 여부 확인
// 책 문서 구조(책 > 장 > 절)에선 버전명이 할아버지(책 문서)에 있어서 여러 단계 올라가야 함
async function ancestorHasLang(t: any, langKey: string): Promise<boolean> {
  let cur: any = t;
  for (let depth = 0; depth < 8 && cur; depth++) {
    cur = await cur.getParentRem();
    const name = richTextToString(cur ? cur.text : null);
    if (name.includes(langKey)) return true;
  }
  return false;
}

// 특정 버전 절의 순수 글자 찾기 (태그·참조 없음)
async function findVersionPlainText(
  plugin: ReactRNPlugin,
  bookName: string,
  ch: number,
  v: number,
  langKey: string
): Promise<string | null> {
  const tagRem = await plugin.rem.findByName([`${bookName} ${ch}:${v}`], null);
  if (!tagRem) return null;
  const tagged = await tagRem.taggedRem();
  for (const t of tagged || []) {
    if (await ancestorHasLang(t, langKey)) return richTextToString((t as any).text).trim();
  }
  return null;
}

// 리치텍스트로 여러 줄(절마다 줄바꿈) 만들어 삽입
async function setLines(plugin: ReactRNPlugin, rem: any, lines: string[]) {
  let b = plugin.richText.text(lines[0]);
  for (let i = 1; i < lines.length; i++) b = b.newline().text(lines[i]);
  await rem.setText(await b.value());
}

// 플레인 텍스트 — 부모(포커스)=컴팩트 링크(배지), 자식 한 블렛=순수 본문(절마다 줄바꿈)
async function insertPlainText(plugin: ReactRNPlugin, langKey: string) {
  const rem = await plugin.focus.getFocusedRem();
  if (!rem) {
    await plugin.app.toast('현재 블록을 못 찾았어요');
    return;
  }
  const parsed = parseRef(richTextToString((rem as any).text));
  if (!parsed) {
    await plugin.app.toast('참조를 못 읽었어요. 예: "마 1:1-3"');
    return;
  }
  if (parsed.error) {
    await plugin.app.toast(parsed.error);
    return;
  }
  const bookName = parsed.book!.ko;
  const dispBook = parsed.displayBook!;
  const verses = parsed.verses!;

  // 순수 본문 모으기 (본문엔 이미 절번호 포함되어 있음 — 중복 금지)
  const lines: string[] = [];
  const missing: string[] = [];
  for (const v of verses) {
    const txt = await findVersionPlainText(plugin, bookName, parsed.ch!, v, langKey);
    if (txt) lines.push(txt);
    else missing.push(`${bookName} ${parsed.ch}:${v}(${langKey})`);
  }
  if (lines.length === 0) {
    await plugin.app.toast('구절을 못 찾음: ' + missing.join(', '));
    return;
  }

  // 링크용 3버전 절 모으기 (배지)
  const allRems: any[] = [];
  for (const v of verses) {
    const tagRem = await plugin.rem.findByName([`${bookName} ${parsed.ch}:${v}`], null);
    if (tagRem) {
      const tagged = await tagRem.taggedRem();
      if (tagged) for (const t of tagged) allRems.push(t);
    }
  }
  const v1 = verses[0];
  const vN = verses[verses.length - 1];
  const label = verses.length > 1 ? `${dispBook} ${parsed.ch}:${v1}-${vN}` : `${dispBook} ${parsed.ch}:${v1}`;

  // 부모(포커스 rem) = 컴팩트 링크
  if (allRems.length) {
    const rangeRem = await plugin.rem.createRem();
    if (rangeRem) {
      await rangeRem.setText(['📎 ' + label]);
      await rangeRem.setParent(null);
      for (const vr of allRems) {
        const c = await plugin.rem.createRem();
        if (!c) continue;
        await c.setParent(rangeRem);
        await c.setText(await plugin.richText.rem(vr).value());
      }
      await rem.setText(await plugin.richText.rem(rangeRem).value());
    }
  }

  // 자식 한 블렛 = 순수 본문 (절마다 줄바꿈)
  const child = await plugin.rem.createRem();
  if (child) {
    await child.setParent(rem);
    await setLines(plugin, child, lines);
  }
  if (missing.length) await plugin.app.toast('일부 못 찾음: ' + missing.join(', '));
}

// ESV+BSB 비교 — 절마다 ESV 줄 / BSB 줄 (아래로 쭉)
async function insertCompareText(plugin: ReactRNPlugin) {
  const rem = await plugin.focus.getFocusedRem();
  if (!rem) {
    await plugin.app.toast('현재 블록을 못 찾았어요');
    return;
  }
  const parsed = parseRef(richTextToString((rem as any).text));
  if (!parsed) {
    await plugin.app.toast('참조를 못 읽었어요. 예: "마 1:1-3"');
    return;
  }
  if (parsed.error) {
    await plugin.app.toast(parsed.error);
    return;
  }
  const bookName = parsed.book!.ko;
  const lines: string[] = [];
  for (const v of parsed.verses!) {
    const esv = await findVersionPlainText(plugin, bookName, parsed.ch!, v, 'ESV');
    const bsb = await findVersionPlainText(plugin, bookName, parsed.ch!, v, 'BSB');
    if (esv) lines.push(`ESV) ${esv}`);
    if (bsb) lines.push(`BSB) ${bsb}`);
  }
  if (lines.length === 0) {
    await plugin.app.toast('구절을 못 찾음');
    return;
  }
  await setLines(plugin, rem, lines);
}

// 방법2 — 요청 언어 본문만 노트에 보이되, 나머지 버전은 자식으로 참조 → 3버전 다 배지
async function insertVersesShowOneBadgeAll(plugin: ReactRNPlugin, langKey: string) {
  const rem = await plugin.focus.getFocusedRem();
  if (!rem) {
    await plugin.app.toast('현재 블록을 못 찾았어요');
    return;
  }
  const raw = richTextToString((rem as any).text);
  const parsed = parseRef(raw);
  if (!parsed) {
    await plugin.app.toast('참조를 못 읽었어요. 예: "마 1:1-3"');
    return;
  }
  if (parsed.error) {
    await plugin.app.toast(parsed.error);
    return;
  }
  const bookName = parsed.book!.ko;
  const displayRems: any[] = []; // 보여줄 버전(요청 언어)
  const otherRems: any[] = []; // 나머지 버전(배지용)
  const missing: string[] = [];
  for (const v of parsed.verses!) {
    const tagRem = await plugin.rem.findByName([`${bookName} ${parsed.ch}:${v}`], null);
    if (!tagRem) {
      missing.push(`${bookName} ${parsed.ch}:${v}`);
      continue;
    }
    const tagged = await tagRem.taggedRem();
    if (!tagged || !tagged.length) {
      missing.push(`${bookName} ${parsed.ch}:${v}`);
      continue;
    }
    for (const t of tagged) {
      if (await ancestorHasLang(t, langKey)) displayRems.push(t);
      else otherRems.push(t);
    }
  }
  if (displayRems.length === 0) {
    await plugin.app.toast(`"${langKey}" 버전을 못 찾음`);
    return;
  }
  // 노트 = 요청 언어 본문
  let builder = plugin.richText.rem(displayRems[0]);
  for (let i = 1; i < displayRems.length; i++) builder = builder.text(' ').rem(displayRems[i]);
  await rem.setText(await builder.value());
  // 나머지 버전 = 자식으로 참조 (→ 배지)
  for (const o of otherRems) {
    const child = await plugin.rem.createRem();
    if (!child) continue;
    await child.setParent(rem);
    await child.setText(await plugin.richText.rem(o).value());
  }
  if (missing.length) await plugin.app.toast('일부 못 찾음: ' + missing.join(', '));
}

// 장 링크 — "마태복음 1-3" → 범위 Rem(3버전 장 문서 참조 → 배지) + 컴팩트 링크
async function insertChapterLinks(plugin: ReactRNPlugin) {
  const rem = await plugin.focus.getFocusedRem();
  if (!rem) {
    await plugin.app.toast('현재 블록을 못 찾았어요');
    return;
  }
  const parsed = parseChapterRef(richTextToString((rem as any).text));
  if (!parsed) {
    await plugin.app.toast('장 참조를 못 읽었어요. 예: "마 1-3"');
    return;
  }
  if (parsed.error) {
    await plugin.app.toast(parsed.error);
    return;
  }
  const bookName = parsed.book!.ko;
  const chapters = parsed.chapters!;
  const c1 = chapters[0];
  const cN = chapters[chapters.length - 1];
  const label = chapters.length > 1 ? `${parsed.displayBook} ${c1}-${cN}장` : `${parsed.displayBook} ${c1}장`;

  // Ⓑ: 각 장 개념의 버전 문서들(taggedRem)을 참조 → 그 장을 "읽을 때" 제목에 배지 (절과 동일)
  const allRems: any[] = [];
  const missing: string[] = [];
  for (const c of chapters) {
    const conceptRem = await plugin.rem.findByName([`${bookName} ${c}장`], null);
    if (conceptRem) {
      const tagged = await conceptRem.taggedRem();
      if (tagged && tagged.length) for (const t of tagged) allRems.push(t);
      else missing.push(`${bookName} ${c}장`);
    } else missing.push(`${bookName} ${c}장`);
  }
  if (allRems.length === 0) {
    await plugin.app.toast('장을 못 찾음: ' + missing.join(', '));
    return;
  }
  const rangeRem = await plugin.rem.createRem();
  if (!rangeRem) { await plugin.app.toast('범위 Rem 생성 실패'); return; }
  await rangeRem.setText(['📎 ' + label]);
  await rangeRem.setParent(null);
  for (const o of allRems) {
    const child = await plugin.rem.createRem();
    if (!child) continue;
    await child.setParent(rangeRem);
    await child.setText(await plugin.richText.rem(o).value());
  }
  await rem.setText(await plugin.richText.rem(rangeRem).value());
  if (missing.length) await plugin.app.toast('일부 못 찾음: ' + missing.join(', '));
}

async function onActivate(plugin: ReactRNPlugin) {
  await plugin.app.registerCommand({
    id: 'bible-ko',
    name: '성경 한글 (개역, 텍스트)',
    action: async () => {
      await insertPlainText(plugin, '개역');
    },
  });

  await plugin.app.registerCommand({
    id: 'bible-esv',
    name: '성경 ESV (텍스트)',
    action: async () => {
      await insertPlainText(plugin, 'ESV');
    },
  });

  await plugin.app.registerCommand({
    id: 'bible-bsb',
    name: '성경 BSB (텍스트)',
    action: async () => {
      await insertPlainText(plugin, 'BSB');
    },
  });

  await plugin.app.registerCommand({
    id: 'bible-compare',
    name: '성경 ESV+BSB 비교 (텍스트)',
    action: async () => {
      await insertCompareText(plugin);
    },
  });

  await plugin.app.registerCommand({
    id: 'bible-link',
    name: '성경 링크 (3버전 배지)',
    action: async () => {
      await insertLinks(plugin);
    },
  });

  await plugin.app.registerCommand({
    id: 'bible-chapter-link',
    name: '성경 장 링크 (예: 마 1-3)',
    action: async () => {
      await insertChapterLinks(plugin);
    },
  });

  await plugin.app.toast('📖 성경 플러그인 로드됨! (한글/ESV/BSB/비교/링크/장링크)');
}

async function onDeactivate(_: ReactRNPlugin) {}

declareIndexPlugin(onActivate, onDeactivate);
