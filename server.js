import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT) || 3001;
const rootDirectory = path.dirname(fileURLToPath(import.meta.url));
const distDirectory = path.join(rootDirectory, 'dist');

app.disable('x-powered-by');

app.get('/api/healthz', (_request, response) => {
  response.json({ success: true });
});

app.get('/api/biometrics/status', (_request, response) => {
  const configuration = {
    database: Boolean(process.env.BIOMETRICS_DATABASE_URL),
    encryptionKey: Boolean(process.env.BIOMETRICS_ENCRYPTION_KEY),
    livenessProvider: Boolean(
      process.env.FACE_LIVENESS_PROVIDER_URL &&
      process.env.FACE_LIVENESS_PROVIDER_API_KEY
    )
  };

  response.json({
    enabled: false,
    configuration,
    message: 'Pendaftaran dan pencocokan wajah belum diimplementasikan. Endpoint tetap nonaktif.'
  });
});

app.post(['/api/biometrics/enroll', '/api/biometrics/verify'], (_request, response) => {
  response.status(503).json({
    success: false,
    message: 'Layanan biometrik belum dikonfigurasi. Tidak ada data wajah yang diproses atau disimpan.'
  });
});

app.use('/api', (_request, response) => {
  response.status(404).json({ success: false, message: 'Endpoint API tidak ditemukan.' });
});

app.use(express.static(distDirectory));

app.get('*', (_request, response) => {
  response.sendFile(path.join(distDirectory, 'index.html'), (error) => {
    if (error) response.status(503).send('Aplikasi belum dibangun. Jalankan npm run build.');
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`PresensiDigital server listening on port ${port}`);
});
