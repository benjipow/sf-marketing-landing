/**
 * The Werkroom intake: receives a finished quiz from benjipow.com/werkroom/ and saves
 *   1. the answers as a Markdown file
 *   2. the same answers as a formatted Google Doc
 *   3. a row in "AI Brand OS — Submission Tracker"
 * Both files go in the "Client Discovery Responses" folder. See README.md for setup.
 *
 * The web address is public, like any contact form, so this script only ever ADDS files.
 * It never reads anything back to the visitor, emails anyone, or accepts a destination.
 */
const FOLDER = 'Client Discovery Responses';
const TRACKER = 'AI Brand OS — Submission Tracker';
const MAX_CHARS = 120000;
const MAX_PER_DAY = 60;

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const raw = (e && e.postData && e.postData.contents) || '';
    if (!raw || raw.length > MAX_CHARS * 2) return reply({ ok: false, error: 'size' });
    const d = JSON.parse(raw);
    if (d.website) return reply({ ok: true }); // hidden field that only bots fill in
    const first = line(d.first, 60), last = line(d.last, 60), email = line(d.email, 120);
    const md = String(d.markdown || '').slice(0, MAX_CHARS);
    if (d.consent !== true || !first || !last || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^# /.test(md) || !/^[\w-]{8,60}$/.test(d.id || '')) return reply({ ok: false, error: 'invalid' });

    lock.waitLock(20000);
    const props = PropertiesService.getScriptProperties(), cache = CacheService.getScriptCache();
    if (cache.get(d.id)) return reply({ ok: true }); // the same submission, sent twice
    const day = 'n-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    const count = Number(props.getProperty(day) || 0);
    if (count >= MAX_PER_DAY) return reply({ ok: false, error: 'busy' });
    if (!count) props.getKeys().filter(k => /^n-/.test(k)).forEach(k => props.deleteProperty(k));
    props.setProperty(day, String(count + 1));

    const folders = DriveApp.getFoldersByName(FOLDER);
    const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(FOLDER);
    const name = 'Brand Discovery - ' + first + ' ' + last + ' - ' + day.slice(2);
    const mdFile = folder.createFile(name + '.md', md, 'text/markdown');
    const doc = writeDoc(name, md);
    DriveApp.getFileById(doc.getId()).moveTo(folder);

    const sheets = DriveApp.getFilesByName(TRACKER);
    if (sheets.hasNext()) SpreadsheetApp.open(sheets.next()).getSheets()[0].appendRow(
      [new Date(), line(d.business, 120), first + ' ' + last, email, line(d.track, 60), 'New', doc.getUrl(), '', '', 'Markdown: ' + mdFile.getUrl()].map(safeCell));
    cache.put(d.id, '1', 21600);
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'failed' });
  } finally {
    lock.releaseLock();
  }
}

/** Turns the quiz's Markdown into a Google Doc. Lines starting with "> " are the client's own words. */
function writeDoc(name, md) {
  const doc = DocumentApp.create(name), body = doc.getBody(), H = DocumentApp.ParagraphHeading;
  md.split('\n').forEach(function (l) {
    if (!l.trim() || l.trim() === '>') return;
    const m = l.match(/^(#{1,3}|>) (.*)$/);
    const p = body.appendParagraph(m ? m[2] : l.replace(/\*\*/g, ''));
    if (m && m[1] !== '>') p.setHeading({ '#': H.TITLE, '##': H.HEADING1, '###': H.HEADING2 }[m[1]]);
    else { p.setHeading(H.NORMAL); if (!m) p.setItalic(true); else p.setItalic(false); }
  });
  doc.saveAndClose();
  return doc;
}

function line(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, max); }
function safeCell(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Run this once from the editor. It asks for permission and saves one test client. */
function testIntake() {
  const r = doPost({ postData: { contents: JSON.stringify({ id: 'test-' + Date.now(), consent: true, first: 'Test', last: 'Client', email: 'test@example.com', business: 'Test studio', track: 'Local service business',
    markdown: '# Brand Discovery: Test Client\n\nEmail: test@example.com\n\n## 1. Niche Discovery\n\n### What do you sell the most of?\n\n> Color correction, mostly.\n' }) } });
  console.log(r.getContent());
}
