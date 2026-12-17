// Haftalık yıldızlar bildirimi. GitHub Actions ile her Pazar akşamı çalışır.
// MOD: auto (yalnızca Pazar 18:00-22:59 İstanbul; herkese gönderir) | bana (yalnızca yönetici cihazına gönderir, deneme amaçlı)
//      deneme (GÖNDERMEZ, kime ne gideceğini listeler)
// Mesajda yalnızca isimler vardır: süre ve sıralama yazılmaz, isimler alfabetik dizilir.
const MOD = (process.env.MOD || 'auto').trim();
const HARIC = ['mustafatayan']; // personel, öğrenci değil
const MIN_SN = 600; // haftada en az 10 dakika çalışmayan yıldız olamaz
const ADMIN_ID = 'yonetici-bildirim';

function norm(s) {
  const t = String(s || '').toLocaleLowerCase('tr').split('ı').join('i').normalize('NFD');
  return t.split('').filter((c) => { const k = c.charCodeAt(0); return k >= 97 && k <= 122; }).join('');
}
function ilkAd(name) {
  if (norm(name) === 'yusufemirtefir') return 'Yusuf';
  const w = String(name || '').trim().split(' ')[0] || '';
  if (!w) return '';
  return w.charAt(0).toLocaleUpperCase('tr') + w.slice(1).toLocaleLowerCase('tr');
}
function istanbul(d) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23', weekday: 'short' }).formatToParts(d);
  const o = {};
  p.forEach((x) => { o[x.type] = x.value; });
  return { day: o.year + '-' + o.month + '-' + o.day, hour: parseInt(o.hour, 10), dow: o.weekday };
}
function gunKaydir(d, n) { return istanbul(new Date(d.getTime() + n * 86400000)).day; }
function topla(days, keys) { let s = 0; keys.forEach((k) => { s += (days && days[k]) || 0; }); return s; }

// ogrenciler: [{id, name, days}] -> yıldız listesi ve herkesin haftalık/önceki hafta toplamı
function hesapla(ogrenciler, now) {
  const bu = [], once = [];
  for (let i = 0; i < 7; i++) bu.push(gunKaydir(now, -i));
  for (let i = 7; i < 14; i++) once.push(gunKaydir(now, -i));
  const rows = ogrenciler
    .filter((o) => o.id !== ADMIN_ID && HARIC.indexOf(norm(o.name)) === -1 && ilkAd(o.name))
    .map((o) => ({ id: o.id, name: o.name, cur: topla(o.days, bu), prev: topla(o.days, once) }));
  const yildiz = rows.filter((r) => r.cur >= MIN_SN).sort((a, b) => b.cur - a.cur).slice(0, 3);
  return { rows, yildiz };
}
function adlar(yildiz) {
  const ilk = yildiz.map((y) => ilkAd(y.name));
  const gor = yildiz.map((y, i) => {
    const ayni = ilk.filter((x) => x === ilk[i]).length > 1;
    const soy = String(y.name || '').trim().split(' ').slice(-1)[0] || '';
    return ayni && soy ? ilk[i] + ' ' + soy.charAt(0).toLocaleUpperCase('tr') + '.' : ilk[i];
  });
  return gor.sort((a, b) => a.localeCompare(b, 'tr'));
}
function mesaj(isimler) {
  let liste;
  if (isimler.length === 1) liste = 'yıldızı: ' + isimler[0];
  else if (isimler.length === 2) liste = 'yıldızları: ' + isimler[0] + ' ve ' + isimler[1];
  else liste = 'yıldızları: ' + isimler[0] + ', ' + isimler[1] + ' ve ' + isimler[2];
  return '🏆 Bu haftanın ' + liste + '! Yeni haftada sen de aralarına katıl 🍽️';
}

module.exports = { hesapla, adlar, mesaj, norm, ilkAd, istanbul };

if (require.main === module) {
  const admin = require('firebase-admin');
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SA)) });
  const db = admin.firestore();
  (async () => {
    const now = new Date();
    const ist = istanbul(now);
    const bugun = ist.day;
    if (MOD === 'auto' && !(ist.dow === 'Sun' && ist.hour >= 18 && ist.hour < 23)) {
      console.log('Pazar akşamı (18:00-22:59) dışında. Çıkılıyor. (İstanbul: ' + ist.dow + ' ' + ist.hour + ':xx)');
      return;
    }
    const snap = await db.collection('students').where('status', '==', 'active').get();
    const adminDoc = snap.docs.find((d) => d.id === ADMIN_ID);
    if (MOD === 'auto' && adminDoc && adminDoc.get('wkLast') && adminDoc.get('wkLast').key === bugun) {
      console.log('Bu hafta zaten gönderildi (' + bugun + '). Çıkılıyor.');
      return;
    }
    const ogr = snap.docs.map((d) => ({ id: d.id, name: d.get('name') || '', days: d.get('days') || {}, fcm: d.get('fcm') || '' }));
    const { rows, yildiz } = hesapla(ogr, now);
    if (!yildiz.length) { console.log('Bu hafta en az 10 dakika çalışan yok. Bildirim gönderilmedi.'); return; }
    const isimler = adlar(yildiz);
    const metin = mesaj(isimler);
    console.log((MOD === 'deneme' ? '[DENEME] ' : '') + 'Mesaj: ' + metin);
    console.log('Yıldızlar (sıralama yalnızca burada, bildirimde yok): ' + yildiz.map((y) => y.name + ' ' + Math.round(y.cur / 60) + ' dk').join(' | '));
    const starIds = new Set(yildiz.map((y) => y.id));
    let hedef = ogr.filter((o) => o.fcm && o.id !== ADMIN_ID && HARIC.indexOf(norm(o.name)) === -1 && ilkAd(o.name));
    const adm = ogr.find((o) => o.id === ADMIN_ID && o.fcm);
    if (MOD === 'bana') hedef = [];
    if (adm) hedef = hedef.concat([adm]);
    console.log('Alıcı sayısı: ' + hedef.length + (adm ? ' (yönetici cihazı dahil)' : ''));
    if (MOD === 'deneme') { hedef.forEach((h) => console.log('  -> ' + h.name)); return; }
    const ts = admin.firestore.FieldValue.serverTimestamp();
    let ok = 0, hata = 0;
    for (const h of hedef) {
      try {
        await admin.messaging().send({
          token: h.fcm,
          data: { title: 'Pratik Lokanta İngilizcesi', body: metin, url: './', tag: 'hafta-yildiz', did: h.id },
          webpush: { headers: { Urgency: 'normal', TTL: '43200' } },
        });
        ok++;
        if (MOD === 'auto' && h.id !== ADMIN_ID) {
          const r = rows.find((x) => x.id === h.id) || { cur: 0, prev: 0 };
          const wk = {}; wk[bugun] = { at: ts, star: starIds.has(h.id), cur: r.cur, prev: r.prev };
          await db.collection('students').doc(h.id).set({ wk: wk }, { merge: true });
          await db.collection('motLog').doc(h.id).set({ last: bugun }, { merge: true }); // aynı akşam ikinci motivasyon mesajı gitmesin
        }
      } catch (e) {
        hata++;
        console.log('HATA', h.name, '|', e.code || e.message);
      }
    }
    if (MOD === 'auto') {
      await db.collection('students').doc(ADMIN_ID).set({ wkLast: { key: bugun, names: isimler, sent: ok, at: ts } }, { merge: true });
    }
    console.log('Tamamlandı. Gönderilen: ' + ok + ', hata: ' + hata);
  })().catch((e) => { console.error(e); process.exit(1); });
}
