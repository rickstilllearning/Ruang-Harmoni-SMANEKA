const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

module.exports = async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { isAnonim, namaPelapor, kelasPelapor, kategori, urgensi, deskripsi } = req.body || {};

      if (!kategori || !urgensi || !deskripsi || String(deskripsi).trim().length < 5) {
        return res.status(400).json({ error: 'Lengkapi kategori, urgensi, dan kronologi minimal 5 karakter.' });
      }

      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const kodeTiket = `SMNK-${randomNum}`;

      const namaFinal = isAnonim ? null : (namaPelapor ? String(namaPelapor).trim() : null);
      const kelasFinal = isAnonim ? null : (kelasPelapor ? String(kelasPelapor).trim() : null);

      const rows = await sql`
        INSERT INTO laporan_safespace
          (kode_tiket, is_anonim, nama_pelapor, kelas_pelapor, kategori, urgensi, deskripsi)
        VALUES
          (${kodeTiket}, ${Boolean(isAnonim)}, ${namaFinal}, ${kelasFinal}, ${kategori}, ${urgensi}, ${String(deskripsi).trim()})
        RETURNING kode_tiket, status, dibuat_pada;
      `;

      return res.status(201).json({
        message: 'Laporan tersimpan aman ke database.',
        tiket: rows[0]
      });
    } catch (error) {
      console.error('POST /api/laporan error:', error);
      return res.status(500).json({ error: 'Gagal menyimpan laporan ke database.' });
    }
  }

  if (req.method === 'GET') {
    try {
      const kode = String(req.query.kode || '').toUpperCase().trim();
      if (!kode) {
        return res.status(400).json({ error: 'Masukkan kode tiket terlebih dahulu.' });
      }

      const rows = await sql`
        SELECT kode_tiket, kategori, urgensi, status, catatan_bk, dibuat_pada
        FROM laporan_safespace
        WHERE kode_tiket = ${kode};
      `;

      if (rows.length === 0) {
        return res.status(404).json({ error: 'Kode tiket tidak ditemukan.' });
      }

      return res.status(200).json(rows[0]);
    } catch (error) {
      console.error('GET /api/laporan error:', error);
      return res.status(500).json({ error: 'Gagal melacak status tiket.' });
    }
  }

  return res.status(405).json({ error: 'Metode tidak diizinkan.' });
};
