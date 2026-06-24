require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sgMail = require('@sendgrid/mail');
const fs = require('fs');

const PORT = process.env.PORT || 3000;
const OWNER_EMAIL = process.env.OWNER_EMAIL || 'busin3386@gmail.com';
const SENDER_EMAIL = process.env.SENDER_EMAIL || process.env.OWNER_EMAIL || 'noreply@motionstudios.local';
const BASE_URL = process.env.SERVER_BASE_URL || `http://localhost:${PORT}`;

const DATA_DIR = './_data';
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
const SUBMISSIONS_PATH = DATA_DIR + '/submissions.json';

function readJson(p, fallback) {
  try { if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p,'utf8')||'null') || fallback; } catch(e) { console.warn('readJson',e); }
  return fallback;
}
function writeJson(p, obj) { try { fs.writeFileSync(p, JSON.stringify(obj, null, 2)); } catch(e) { console.warn('writeJson',e); } }

// ensure files
if (!fs.existsSync(SUBMISSIONS_PATH)) writeJson(SUBMISSIONS_PATH, []);

if (!process.env.SENDGRID_API_KEY) {
  console.warn('Warning: SENDGRID_API_KEY not set. Server will run but sending will fail.');
}

sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

const app = express();
app.use(cors());
app.use(express.json({ limit: '200kb' }));

app.get('/', (req, res) => res.json({ ok: true, service: 'motion-studios-email-server' }));

// SSE clients
const sseClients = new Set();
function broadcastEvent(name, data) {
  const payload = `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) {
    try { res.write(payload); } catch (e) { /* ignore */ }
  }
}

app.get('/api/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive'
  });
  res.write('\n');
  sseClients.add(res);

  req.on('close', () => { sseClients.delete(res); });
});

// POST /api/send-application
// body: { fullName, email, role, portfolio, message }
app.post('/api/send-application', async (req, res) => {
  try {
    const { fullName, email, role, portfolio, message } = req.body || {};
    if (!email || !fullName) return res.status(400).json({ error: 'fullName and email required' });

    const infoTxt = `When joining this team, please keep in mind the following:\n\n- This project may fumble and there is a risk you will spend time that does not lead to immediate payment.\n- Join primarily for the fun, learning, and collaboration.\n- If the film/project becomes successful, contributors may receive equal royalties/money.\n- Participation is a gamble: you are investing your time and may not receive payment.\n- You may quit at any time, but know that leaving may mean you have lost time or potential earnings.\n\nApplicant: ${fullName}`;

    const attachment = Buffer.from(infoTxt, 'utf8').toString('base64');

    // Try to include the server README for owner review (if present)
    let readmeBase64 = null;
    try {
      const readmePath = './README_SERVER.md';
      if (fs.existsSync(readmePath)) {
        const readmeContent = fs.readFileSync(readmePath);
        readmeBase64 = Buffer.from(readmeContent).toString('base64');
      }
    } catch (e) {
      console.warn('Could not read README_SERVER.md', e);
    }

    // persist submission with id
    const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8);
    const submissions = readJson(SUBMISSIONS_PATH, []);
    const submission = { id, fullName, email, role, portfolio, message, createdAt: new Date().toISOString(), accepted: false };
    submissions.push(submission);
    writeJson(SUBMISSIONS_PATH, submissions);

    // broadcast new-submission event to SSE clients
    try { broadcastEvent('new-submission', { id, fullName, email, role, createdAt: submission.createdAt }); } catch(e){ }

    // accept link for owner
    const acceptLink = `${BASE_URL}/api/accept?submissionId=${encodeURIComponent(id)}`;

    // Message to owner
    const ownerMsg = {
      to: OWNER_EMAIL,
      from: SENDER_EMAIL,
      subject: `Application received — ${fullName}`,
      text: `New application:\n\nName: ${fullName}\nEmail: ${email}\nRole: ${role || ''}\nPortfolio: ${portfolio || ''}\n\nMessage:\n${message || ''}\n\nTo ACCEPT this applicant and increment the public join count, open this URL in a browser:\n${acceptLink}`,
      attachments: [
        { content: attachment, filename: 'The information to keep in mind.txt', type: 'text/plain', disposition: 'attachment' }
      ]
    };

    // attach README to owner if available
    if (readmeBase64) {
      ownerMsg.attachments.push({ content: readmeBase64, filename: 'README_SERVER.md', type: 'text/markdown', disposition: 'attachment' });
    }

    // Message to applicant (confirmation)
    const applicantMsg = {
      to: email,
      from: SENDER_EMAIL,
      subject: 'Motion Studios — Application Received',
      text: `Hi ${fullName || 'Applicant'},\n\nThank you for applying to Motion Studios. We have received your application and it is being reviewed. Please find attached important information about participation and royalties.\n\nBest,\nMotion Studios`,
      attachments: [
        { content: attachment, filename: 'The information to keep in mind.txt', type: 'text/plain', disposition: 'attachment' }
      ]
    };

    // attach README to applicant as well if available
    if (readmeBase64) {
      applicantMsg.attachments.push({ content: readmeBase64, filename: 'README_SERVER.md', type: 'text/markdown', disposition: 'attachment' });
    }

    // Send both emails
    const sendPromises = [];
    if (process.env.SENDGRID_API_KEY) {
      sendPromises.push(sgMail.send(ownerMsg));
      sendPromises.push(sgMail.send(applicantMsg));
    } else {
      console.warn('SENDGRID_API_KEY missing — skipping send.');
    }

    await Promise.all(sendPromises);

    return res.json({ ok: true, message: 'Notifications queued/sent' });
  } catch (err) {
    console.error('send-application error', err?.response || err);
    return res.status(500).json({ error: 'send_failed', detail: err?.message || String(err) });
  }
});

// GET join count
// join-count endpoint removed

// Accept endpoint: mark submission accepted and increment join count
app.get('/api/accept', (req, res) => {
  const submissionId = req.query.submissionId;
  if (!submissionId) return res.status(400).send('submissionId required');
  const submissions = readJson(SUBMISSIONS_PATH, []);
  const sub = submissions.find(s => s.id === submissionId);
  if (!sub) return res.status(404).send('submission not found');
  if (sub.accepted) return res.send('This application was already accepted.');
  sub.accepted = true;
  sub.acceptedAt = new Date().toISOString();
  writeJson(SUBMISSIONS_PATH, submissions);

  return res.send(`<html><body><h2>Applicant accepted</h2><p>${sub.fullName} has been accepted.</p></body></html>`);
});

// JSON accept endpoint for admin UI
app.post('/api/accept-json', (req, res) => {
  try {
    const submissionId = req.body && req.body.submissionId;
    if (!submissionId) return res.status(400).json({ error: 'submissionId required' });
    const submissions = readJson(SUBMISSIONS_PATH, []);
    const sub = submissions.find(s => s.id === submissionId);
    if (!sub) return res.status(404).json({ error: 'submission not found' });
    if (sub.accepted) return res.json({ ok: true, message: 'already accepted' });
    sub.accepted = true; sub.acceptedAt = new Date().toISOString();
    writeJson(SUBMISSIONS_PATH, submissions);

    return res.json({ ok: true });
  } catch (e) { return res.status(500).json({ error: 'server_error' }); }
});

// submissions list for admin UI
app.get('/api/submissions', (req, res) => {
  const submissions = readJson(SUBMISSIONS_PATH, []);
  res.json({ submissions });
});

app.listen(PORT, () => console.log(`Email server listening on http://localhost:${PORT}`));
