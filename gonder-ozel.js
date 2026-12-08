// Doğum günü ve bayram bildirimleri: her gün İstanbul saatiyle 15:00'te çalışır.
// Yalnızca o gün bir doğum günü ya da bayram varsa bildirim gider.

// Resmî bayramlar (her yıl aynı gün) – anahtar: 'AA-GG'
const RESMI = {
  '04-23': ['🇹🇷 23 Nisan kutlu olsun!', '🎈 Ulusal Egemenlik ve Çocuk Bayramımız kutlu olsun! 🎉'],
  '05-01': ['🌷 1 Mayıs kutlu olsun!', '💪 Emek ve Dayanışma Günümüz kutlu olsun! 🤝'],
  '05-19': ['🇹🇷 19 Mayıs kutlu olsun!', '⚽ Atatürk\'ü Anma, Gençlik ve Spor Bayramımız kutlu olsun! 🏃'],
  '08-30': ['🇹🇷 30 Ağustos kutlu olsun!', '🎖️ Zafer Bayramımız kutlu olsun! 🎉'],
  '10-29': ['🇹🇷 Cumhuriyet Bayramımız kutlu olsun!', '🎉 29 Ekim\'de Cumhuriyetimizin kuruluşunu birlikte kutluyoruz! 🌟'],
};
// Dinî bayramların 1. günü – anahtar: 'YYYY-AA-GG' (Diyanet takvimi / 2028 sonrası astronomik hesap; her yıl kontrol edilmeli)
const RAMAZAN = ['2027-03-09', '2028-02-27', '2029-02-15', '2030-02-05', '2031-01-25'];
const KURBAN = ['2027-05-16', '2028-05-05', '2029-04-24', '2030-04-14', '2031-04-03'];
const DINI = {};
RAMAZAN.forEach(d => DINI[d] = ['🌙 Ramazan Bayramınız mübarek olsun!', '🍬 Sevdiklerinizle sağlık, huzur ve mutlulukla nice bayramlara 🤲']);
KURBAN.forEach(d => DINI[d] = ['🐑 Kurban Bayramınız mübarek olsun!', '🌙 Hayırlara vesile olsun, sevdiklerinizle nice bayramlara 🤲']);

const norm = s => String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
const titleTR = s => String(s || '').trim().split(/\s+/).map(w => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1).toLocaleLowerCase('tr')).join(' ');
const firstName = s => titleTR(s).split(' ')[0];
const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

function istanbulToday(now) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(now || new Date()).reduce((o, x) => (o[x.type] = x.value, o), {});
  return { y: +p.year, m: p.month, d: p.day };
}

// bd 'YYYY-AA-GG'; 29 Şubat doğumlular artık olmayan yıllarda 28 Şubat'ta kutlanır
function isBirthday(bd, t) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(bd || '')) return false;
  const md = bd.slice(5);
  if (md === t.m + '-' + t.d) return true;
  return md === '02-29' && !isLeap(t.y) && t.m === '02' && t.d === '28';
}

function plan(today, students) {
  // students: [{id, name, token, bd}] – yalnızca aktif ve bildirim izni olanlar
  const out = [];
  const key = today.m + '-' + today.d;
  const hol = RESMI[key] || DINI[today.y + '-' + key];
  if (hol) out.push({ tokens: students.map(s => s.token), title: hol[0], body: hol[1], tag: 'ozel-bayram' });

  const bdays = students.filter(s => isBirthday(s.bd, today));
  const seen = new Set();
  bdays.forEach(b => {
    const nm = norm(b.name);
    if (seen.has(nm)) return;
    seen.add(nm);
    const age = today.y - +b.bd.slice(0, 4);
    const ageTxt = age > 0 && age < 100 ? age : null;
    const same = students.filter(s => norm(s.name) === nm);
    const sameIds = new Set(same.map(s => s.id));
    out.push({
      tokens: same.map(s => s.token),
      title: '🎂 Doğum günün kutlu olsun ' + firstName(b.name) + '! 🎉',
      body: (ageTxt ? ageTxt + ' yaşına girdin! ' : '') + 'Kanaat ailesi seninle, nice mutlu yıllara 🥳🎁',
      tag: 'ozel-dogum-' + nm, url: './?dgs=1',
    });
    out.push({
      tokens: students.filter(s => !sameIds.has(s.id)).map(s => s.token),
      title: '🎈 Bugün doğum günü: ' + titleTR(b.name) + '!',
      body: (ageTxt ? ageTxt + ' yaşına giriyor 🎂 ' : '🎂 ') + 'Kutladın mı? Bir tebrik herkesi mutlu eder 🎁😊',
      tag: 'ozel-dogum-' + nm,
      url: './?dg=' + encodeURIComponent(titleTR(b.name)) + (ageTxt ? '&yas=' + ageTxt : ''),
    });
  });
  // Yönetici telefonuna: yarın doğum günü olan öğrenci için şarkı hatırlatması
  const adm = students.filter(s => s.id === 'yonetici-bildirim').map(s => s.token);
  if (adm.length) {
    const dt = new Date(Date.UTC(today.y, +today.m - 1, +today.d + 1));
    const tm = { y: dt.getUTCFullYear(), m: String(dt.getUTCMonth() + 1).padStart(2, '0'), d: String(dt.getUTCDate()).padStart(2, '0') };
    const seenT = new Set();
    students.filter(s => s.id !== 'yonetici-bildirim' && isBirthday(s.bd, tm)).forEach(b => {
      const nm = norm(b.name);
      if (seenT.has(nm)) return;
      seenT.add(nm);
      out.push({ tokens: adm, title: '🎼 Yarın doğum günü: ' + titleTR(b.name), body: firstName(b.name) + ' için şarkı hazır mı? Kontrol edin.', tag: 'admin-dogum-' + nm, url: './admin.html' });
    });
  }
  return out.filter(m => m.tokens.length);
}

module.exports = { plan, isBirthday, istanbulToday, DINI, RESMI };

if (require.main === module) {
  const admin = require('firebase-admin');
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SA)) });
  const db = admin.firestore();
  const today = process.env.TEST_DATE
    ? { y: +process.env.TEST_DATE.slice(0, 4), m: process.env.TEST_DATE.slice(5, 7), d: process.env.TEST_DATE.slice(8, 10) }
    : istanbulToday();
  const TEST_NAME = norm(process.env.TEST_NAME || '');

  // her cihaza kendi doc kimliğiyle gönderir (cihaz bildirimi alınca kontrol panelinde işaretlenir)
  async function deliver(m, students) {
    const byTok = {};
    students.forEach(s => { byTok[s.token] = s; });
    const toks = m.tokens.filter(t => byTok[t]);
    for (let i = 0; i < toks.length; i += 500) {
      const chunk = toks.slice(i, i + 500);
      const res = await admin.messaging().sendEach(chunk.map(t => ({
        token: t,
        data: { title: m.title, body: m.body, url: m.url || './', tag: m.tag, did: byTok[t].id },
        webpush: { headers: { Urgency: 'high', TTL: '43200' } },
      })));
      for (let k = 0; k < res.responses.length; k++) {
        const r = res.responses[k], st = byTok[chunk[k]];
        if (!r.success) {
          const c = r.error && r.error.code;
          console.log('  HATA', st.name, '|', c, '|', r.error && r.error.message);
          if (c === 'messaging/registration-token-not-registered' || c === 'messaging/invalid-registration-token') {
            console.log('  -> Bu cihazın bildirim kaydı geçersiz, silindi; kişi uygulamayı açıp "Bildirimi aç"a yeniden dokunmalı.');
            await db.collection('students').doc(st.id).update({ fcm: admin.firestore.FieldValue.delete() });
          }
        } else console.log('  İletildi (FCM kabul etti):', st.name);
      }
      console.log('Gönderildi:', res.successCount, 'Başarısız:', res.failureCount);
    }
  }

  (async () => {
    const snap = await db.collection('students').where('status', '==', 'active').get();
    const students = [], noTok = [];
    snap.forEach(d => {
      const o = { id: d.id, name: d.get('name'), token: d.get('fcm'), bd: d.get('bd') };
      if (o.token) students.push(o); else noTok.push(o);
    });
    console.log('Tarih:', today.y + '-' + today.m + '-' + today.d, '| aktif kişi:', snap.size, '| bildirimli cihaz:', students.length);
    snap.forEach(d => console.log(' -', d.get('name'), '| bildirim kaydı:', d.get('fcm') ? 'VAR' : 'YOK', '| doğum tarihi:', d.get('bd') || 'girilmemiş'));

    if (TEST_NAME) {
      const hit = students.filter(s => norm(s.name).includes(TEST_NAME));
      const miss = noTok.filter(s => norm(s.name).includes(TEST_NAME));
      console.log('DENEME: "' + TEST_NAME + '" için bildirimli cihaz:', hit.length, '| bildirim kaydı olmayan kayıt:', miss.length);
      if (!hit.length) { console.log('Bu kişiye gönderilemez: uygulamada bildirim kaydı yok (Bildirimi aç düğmesine dokunulmamış ya da kayıt silinmiş).'); return; }
      const ref = hit[0];
      const age = /^\d{4}-/.test(ref.bd || '') ? today.y - +ref.bd.slice(0, 4) : null;
      await deliver({
        tokens: hit.map(s => s.token),
        title: '🎂 Doğum günün kutlu olsun ' + firstName(ref.name) + '! 🎉 (deneme)',
        body: (age > 0 && age < 100 ? age + ' yaşına girdin! ' : '') + 'Kanaat ailesi seninle, nice mutlu yıllara 🥳🎁',
        tag: 'ozel-dogum-deneme', url: './?dgs=1',
      }, hit);
      return;
    }

    const msgs = plan(today, students);
    if (!msgs.length) { console.log('Bugün doğum günü ya da bayram yok.'); return; }
    for (const m of msgs) {
      console.log('Gönderiliyor:', m.title, '→', m.tokens.length, 'cihaz');
      if (!process.env.DRY_RUN) await deliver(m, students);
    }
    noTok.filter(s => isBirthday(s.bd, today)).forEach(s => console.log('UYARI: bugün doğum günü olan', s.name, 'için bildirim kaydı yok, ona gitmedi.'));
  })().catch(e => { console.error(e); process.exit(1); });
}
