import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method tidak diizinkan' });
  }

  try {
    const sql = neon(process.env.DATABASE_URL);
    const {
      client_timestamp,
      sikap_perbedaan,
      kebiasaan_literasi,
      respon_lingkungan,
      catatan_refleksi
    } = req.body || {};

    await sql`
      INSERT INTO harmoni_reflections (
        client_timestamp,
        sikap_perbedaan,
        kebiasaan_literasi,
        respon_lingkungan,
        catatan_refleksi
      ) VALUES (
        ${client_timestamp || new Date().toISOString()},
        ${sikap_perbedaan || ''},
        ${kebiasaan_literasi || ''},
        ${respon_lingkungan || ''},
        ${catatan_refleksi || ''}
      )
    `;

    return res.status(200).json({ ok: true, message: 'Refleksi tersimpan ke Neon DB' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Gagal menyimpan data' });
  }
}
