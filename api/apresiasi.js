const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

const KATA_TERLARANG = ['kasar', 'benci', 'bodoh', 'anjing', 'babi', 'sara'];

function punyaKataTerlarang(teks) {
  const lower = String(teks || '').toLowerCase();
  return KATA_TERLARANG.some((kata) => lower.includes(kata));
}

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const rows = await sql`
        SELECT id, pengirim, pesan, warna_kartu, jumlah_like, dibuat_pada
        FROM dinding_apresiasi
        ORDER BY dibuat_pada DESC
        LIMIT 40;
      `;
      return res.status(200).json(rows);
    } catch (error) {
      console.error('GET /api/apresiasi error:', error);
      return res.status(500).json({ error: 'Gagal memuat dinding apresiasi.' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { pengirim, pesan, warnaKartu } = req.body || {};
      const cleanPesan = String(pesan || '').trim();

      if (cleanPesan.length < 5) {
        return res.status(400).json({ error: 'Pesan apresiasi minimal 5 karakter.' });
      }

      if (punyaKataTerlarang(cleanPesan)) {
        return res.status(400).json({
          error: 'Pesan terdeteksi memakai kata kurang pantas. Silakan tulis dukungan positif.'
        });
      }

      const allowedColors = ['amber', 'sky', 'emerald', 'rose'];
      const warnaFinal = allowedColors.includes(warnaKartu) ? warnaKartu : 'amber';
      const pengirimFinal = String(pengirim || '').trim() || 'Warga SMANEKA';

      const rows = await sql`
        INSERT INTO dinding_apresiasi (pengirim, pesan, warna_kartu)
        VALUES (${pengirimFinal}, ${cleanPesan}, ${warnaFinal})
        RETURNING id, pengirim, pesan, warna_kartu, jumlah_like, dibuat_pada;
      `;

      return res.status(201).json(rows[0]);
    } catch (error) {
      console.error('POST /api/apresiasi error:', error);
      return res.status(500).json({ error: 'Gagal menyimpan pesan apresiasi.' });
    }
  }

  if (req.method === 'PATCH') {
    try {
      const id = Number.parseInt(req.query.id, 10);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'ID pesan tidak valid.' });
      }

      const rows = await sql`
        UPDATE dinding_apresiasi
        SET jumlah_like = jumlah_like + 1
        WHERE id = ${id}
        RETURNING id, jumlah_like;
      `;

      if (rows.length === 0) {
        return res.status(404).json({ error: 'Pesan tidak ditemukan.' });
      }

      return res.status(200).json(rows[0]);
    } catch (error) {
      console.error('PATCH /api/apresiasi error:', error);
      return res.status(500).json({ error: 'Gagal memperbarui jumlah suka.' });
    }
  }

  return res.status(405).json({ error: 'Metode tidak diizinkan.' });
};
