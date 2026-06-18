const express = require('express');
const router = express.Router();
const db = require('../db');

const LONG_POLL_TIMEOUT_MS = 25000;
const LONG_POLL_CHECK_INTERVAL_MS = 1000;

let waitingClients = [];

router.post('/', (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) {
    return res.status(400).json({ error: 'text is required' });
  }

  const created_at = new Date().toISOString();

  db.run(
    'INSERT INTO messages (text, created_at) VALUES (?, ?)',
    [text, created_at],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'failed to insert message' });
      }

      const newMessage = {
        id: this.lastID,
        text,
        created_at
      };

      res.status(201).json(newMessage);

      const clientsToNotify = waitingClients;
      waitingClients = [];

      clientsToNotify.forEach(client => {
        clearTimeout(client.timeoutId);
        client.res.json([newMessage]);
      });
    }
  );
});

router.get('/short-poll', (req, res) => {
  const lastId = parseInt(req.query.lastId, 10) || 0;

  db.all(
    'SELECT * FROM messages WHERE id > ? ORDER BY id ASC',
    [lastId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'failed to fetch messages' });
      }
      res.json(rows);
    }
  );
});

router.get('/long-poll', (req, res) => {
  const lastId = parseInt(req.query.lastId, 10) || 0;

  db.all(
    'SELECT * FROM messages WHERE id > ? ORDER BY id ASC',
    [lastId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'failed to fetch messages' });
      }

      if (rows.length > 0) {
        return res.json(rows);
      }

      const timeoutId = setTimeout(() => {
        waitingClients = waitingClients.filter(client => client.res !== res);
        res.json([]);
      }, LONG_POLL_TIMEOUT_MS);

      waitingClients.push({ res, timeoutId });
    }
  );
});

module.exports = router;