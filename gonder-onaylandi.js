// Onaylanan öğrencilere "Onaylandınız" bildirimi gönderir (onay bildirimi iş akışıyla birlikte çalışır).
// Yalnızca daha önce onay bekleyen olarak görülmüş (onayBildirim kaydı olan), bildirimi açık ve onaylı cihazlara bir kez gönderilir.
const admin = require('firebase-admin');
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SA)) });
const db = admin.firestore();

(async () => {
  const act = await db.collection('students').where('status', '==', 'active').get();
  let sent = 0;
  for (const d of act.docs) {
    const token = d.get('fcm');
    if (!token) continue;
    const ref = db.collection('onayBildirim').doc(d.id);
    const n = await ref.get();
    if (!n.exists || n.get('onaylandi')) continue;
    try {
      await admin.messaging().send({
        token,
        data: { title: '✅ Onaylandınız', body: 'Uygulamaya girebilirsiniz. İyi çalışmalar! 🍽️', url: './', tag: 'onaylandi', did: d.id },
        webpush: { headers: { Urgency: 'high', TTL: '43200' } },
      });
      await ref.set({ onaylandi: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
      sent++;
      console.log('İletildi:', d.get('name'));
    } catch (e) {
      console.log('HATA', d.get('name'), '|', e.code || e.message);
      if (e.code === 'messaging/registration-token-not-registered') {
        await ref.set({ onaylandi: 'gecersiz-token' }, { merge: true });
      }
    }
  }
  console.log('Onay bildirimi gönderilen:', sent);
})().catch(e => { console.error(e); process.exit(1); });
