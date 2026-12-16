import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method tidak diizinkan' });
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return res.status(500).json({ error: 'DATABASE_URL belum diatur' });
  }

  try {
    const sql = neon(connectionString);
    const {
      client_timestamp,
      nama,
      kelas,
      cerita
    } = req.body || {};

    await sql`
      INSERT INTO harmoni_stories (
        client_timestamp,
        nama,
        kelas,
        cerita
      ) VALUES (
        ${client_timestamp || new Date().toISOString()},
        ${nama || ''},
        ${kelas || ''},
        ${cerita || ''}
      )
    `;

    return res.status(200).json({ ok: true, message: 'Cerita tersimpan ke Neon DB' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Gagal menyimpan cerita' });
  }
}
