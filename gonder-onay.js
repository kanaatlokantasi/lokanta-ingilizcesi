// Onay bekleyen cihazlar: yöneticinin telefonuna bildirim gönderir (her 10 dakikada bir çalışır).
// Bildirim, uygulamada adı OWNER_NAME içeren ve bildirimi açık olan onaylı cihaza gider.
const admin = require('firebase-admin');
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SA)) });
const db = admin.firestore();
const norm = s => String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
const OWNER = norm(process.env.OWNER_NAME || 'bahadır kargılı');

(async () => {
  const pend = await db.collection('students').where('status', '==', 'pending').get();
  if (pend.empty) { console.log('Onay bekleyen cihaz yok.'); return; }
  const fresh = [];
  for (const d of pend.docs) {
    const n = await db.collection('onayBildirim').doc(d.id).get();
    if (!n.exists) fresh.push(d);
  }
  console.log('Bekleyen:', pend.size, '| daha önce bildirilmemiş:', fresh.length);
  if (!fresh.length) return;

  const act = await db.collection('students').where('status', '==', 'active').get();
  const owners = [];
  act.forEach(d => {
    const t = d.get('fcm');
    if (t && norm(d.get('name')).includes(OWNER)) owners.push({ id: d.id, token: t, name: d.get('name') });
  });
  if (!owners.length) {
    console.log('Yönetici cihazı bulunamadı (adı "' + OWNER + '" içeren, onaylı ve bildirimi açık cihaz yok). Bildirim gönderilmedi.');
    return;
  }

  const names = fresh.map(d => String(d.get('name') || 'Adsız').slice(0, 40));
  const title = fresh.length === 1 ? '🔔 Onay bekleyen cihaz' : '🔔 ' + fresh.length + ' cihaz onay bekliyor';
  const body = names.join(', ') + (fresh.length === 1 ? ' girişi için onayınızı bekliyor' : ' onayınızı bekliyor');
  let sent = 0;
  for (const o of owners) {
    try {
      await admin.messaging().send({
        token: o.token,
        data: { title, body, url: './admin.html', tag: 'onay-bekleyen', did: o.id },
        webpush: { headers: { Urgency: 'high', TTL: '43200' } },
      });
      sent++;
      console.log('İletildi (FCM kabul etti):', o.name);
    } catch (e) {
      console.log('HATA', o.name, '|', e.code || e.message);
    }
  }
  if (!sent) { console.log('Bildirim iletilemedi, sonraki çalışmada tekrar denenecek.'); return; }
  const b = db.batch();
  fresh.forEach(d => b.set(db.collection('onayBildirim').doc(d.id), { at: admin.firestore.FieldValue.serverTimestamp(), name: d.get('name') || '' }));
  await b.commit();
  console.log('Bildirilen cihaz sayısı:', fresh.length);
})().catch(e => { console.error(e); process.exit(1); });
