import { Readable } from 'node:stream';
import { google } from 'googleapis';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  try {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_DRIVE_CLIENT_ID,
      process.env.GOOGLE_DRIVE_CLIENT_SECRET,
      'https://google.com'
    );

    oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN,
    });

    const drive = google.drive({ version: 'v3', auth: oauth2Client });

    const payload = {
      backedUpAt: new Date().toISOString(),
      localStorageData: req.body?.data || {},
    };

    const jsonText = JSON.stringify(payload, null, 2);
    const fileName = `study-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;

    const response = await drive.files.create({
      requestBody: {
        name: fileName,
        parents: [process.env.GOOGLE_DRIVE_FOLDER_ID],
      },
      media: {
        mimeType: 'application/json',
        body: Readable.from([jsonText]),
      },
      fields: 'id, name',
    });

    return res.status(200).json({ ok: true, file: response.data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
