// Motivasyon bildirimleri (ada özel). GitHub Actions ile çalışır.
// MOD: auto (otomatik kurallar) | hemen (Mesaj 2'yi seçili 5 öğrenciye gönder) | deneme (auto mantığı, GÖNDERMEZ, sadece listeler)
// Gönderim yalnızca İstanbul saatiyle 12:00-20:59 arasında yapılır. Bir öğrenciye günde en fazla 1 motivasyon mesajı gider.
const admin = require('firebase-admin');
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SA)) });
const db = admin.firestore();
const MOD = (process.env.MOD || 'auto').trim();
const DRY = MOD === 'deneme';

// Mesaj 2 için hemen gönderilecek öğrenciler (boşluksuz, küçük harf, Türkçe karaktersiz eşleşir)
const HARIC = ['mustafatayan'];
const HEMEN = ['hakanyontan', 'mustafaipekci', 'yusufemirtefir', 'onuryilmaz', 'alperenyucel'];

// Seviye başına kelime/cümle sayısı ve bölüm başlıkları (uygulamadaki verilerden)
const L1_TOTAL = 384, L2_TOTAL = 66, ESIK = 0.8;
const L1_TITLES = ['Kök sebzeler', 'Yapraklı sebzeler ve otlar', 'Diğer sebzeler', 'Baklagiller ve diğerleri', 'Meyveler', 'Baharatlar', 'Kırmızı etler', 'Tavuk, hindi ve yumurta', 'Balık ve deniz ürünleri', 'Çorbalar', 'Sıcak sebze yemekleri', 'Pilavlar ve makarnalar', 'Et yemekleri', 'Köfteler', 'Izgaralar', 'Zeytinyağlı yemekler', 'Salatalar', 'Kompostolar', 'Tatlılar', 'Dondurmalar', 'İçecekler', 'Kısa sohbetler', 'Kelimeler', 'Alerji ve diyet soruları'];
const L2_PREFIX = ['Diyalog ', 'Servis cümleleri'];

const MSG = {
  m2: (ad) => ad + ', ilerlemen harika gidiyor! Kısa bir tekrar için uygulamayı aç. 🍽️',
  m3: (ad) => ad + ', her gün 5 dakika bile çok şey kazandırır. Bugünkü dersine bekliyoruz!',
  m4: (ad) => 'Aferin ' + ad + '! Öğrendiklerin müşterilerimize hizmetimizi güzelleştiriyor. 👏',
  m5: (ad) => ad + ', bir süredir seni göremedik. Uygulama seni bekliyor, kaldığın yerden devam edelim. 🌟',
  m6: (ad) => ad + ', yeni seviyeye çok az kaldı. Birlikte tamamlayalım! 🚀',
};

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
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(d);
  const o = {};
  p.forEach((x) => { o[x.type] = x.value; });
  return { day: o.year + '-' + o.month + '-' + o.day, hour: parseInt(o.hour, 10) };
}
function gunKaydir(d, n) { return istanbul(new Date(d.getTime() + n * 86400000)).day; }
function ms(v) { return v && v.toMillis ? v.toMillis() : 0; }

function ilerleme(words, level) {
  const keys = Object.keys(words || {});
  let say = 0;
  keys.forEach((k) => {
    const baslik = k.split('|')[0];
    if (level >= 2) { if (L2_PREFIX.some((p) => baslik.indexOf(p) === 0)) say++; }
    else if (L1_TITLES.indexOf(baslik) > -1) say++;
  });
  return say / (level >= 2 ? L2_TOTAL : L1_TOTAL);
}

async function gonder(token, id, mid, ad) {
  await admin.messaging().send({
    token,
    data: { title: 'Pratik Lokanta İngilizcesi', body: MSG[mid](ad), url: './', tag: 'mot-' + mid, did: id },
    webpush: { headers: { Urgency: 'normal', TTL: '43200' } },
  });
}

(async () => {
  const now = new Date();
  const ist = istanbul(now);
  if (ist.hour < 12 || ist.hour >= 21) {
    console.log('Saat dışı (İstanbul ' + ist.hour + ':xx). Gönderim yalnızca 12:00-20:59 arası. Çıkılıyor.');
    return;
  }
  const bugun = ist.day, dun = gunKaydir(now, -1), evvelsi = gunKaydir(now, -2);
  const snap = await db.collection('students').where('status', '==', 'active').get();
  let gidecek = 0, hata = 0;
  for (const d of snap.docs) {
    const id = d.id;
    if (id === 'yonetici-bildirim') continue;
    if (HARIC.indexOf(norm(d.get('name'))) > -1) continue; // personel, ogrenci degil
    const token = d.get('fcm');
    const name = d.get('name') || '';
    const ad = ilkAd(name);
    if (!token || !ad) continue;
    const logRef = db.collection('motLog').doc(id);
    const lg = (await logRef.get()).data() || {};
    let mid = null;

    if (MOD === 'hemen') {
      if (HEMEN.indexOf(norm(name)) === -1) continue;
      if (lg.m2At) continue; // bir kez
      mid = 'm2';
    } else {
      if (lg.last === bugun) continue; // günde en fazla 1
      const days = d.get('days') || {};
      const secsBugun = days[bugun] || 0;
      const lastSeen = ms(d.get('lastSeen'));
      const level = d.get('level') >= 2 ? 2 : 1;
      const m6log = lg.m6 || {};
      if (ilerleme(d.get('words'), level) >= ESIK && !m6log['L' + level]) mid = 'm6';
      else if (lastSeen && now.getTime() - lastSeen >= 40 * 3600000 && !days[bugun] && !days[dun] && !days[evvelsi] && now.getTime() - ms(lg.m5At) >= 70 * 3600000) mid = 'm5';
      else if (now.getTime() - ms(lg.m3At) >= 47 * 3600000) mid = 'm3';
      else if (secsBugun >= 300 && lg.m4 !== bugun) mid = 'm4';
    }
    if (!mid) continue;
    gidecek++;
    console.log((DRY ? '[DENEME] ' : '') + mid + ' -> ' + name + ' (' + ad + '): ' + MSG[mid](ad));
    if (DRY) continue;
    try {
      await gonder(token, id, mid, ad);
      const ts = admin.firestore.FieldValue.serverTimestamp();
      const upd = { last: bugun, name: name };
      if (mid === 'm2') upd.m2At = ts;
      if (mid === 'm3') upd.m3At = ts;
      if (mid === 'm4') upd.m4 = bugun;
      if (mid === 'm5') upd.m5At = ts;
      if (mid === 'm6') upd.m6 = Object.assign({}, lg.m6 || {}, { ['L' + (d.get('level') >= 2 ? 2 : 1)]: bugun });
      await logRef.set(upd, { merge: true });
      // Yönetici sayfası motLog'u okuyamıyor (kurallar); aynı bilgiyi öğrenci kaydına da yaz.
      await d.ref.set({ motSon: { [mid]: ts } }, { merge: true });
    } catch (e) {
      hata++;
      console.log('HATA', name, '|', e.code || e.message);
      if (e.code === 'messaging/registration-token-not-registered') await logRef.set({ gecersizToken: true }, { merge: true });
    }
  }
  console.log('Tamamlandı. Gönderilecek/gönderilen: ' + gidecek + ', hata: ' + hata);
})().catch((e) => { console.error(e); process.exit(1); });
