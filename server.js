const express = require('express');
const config = require('./config');
const db = require('./db');

const app = express();
app.use(express.json({ limit: '16kb' }));
app.use(express.static('public'));

// GET /login/ — без токена
app.get('/login/', (req, res) => {
  res.type('text/plain').send(config.ownerLogin);
});

// middleware для /api/
const auth = (req, res, next) => {
  const h = req.get('Authorization') || '';
  const m = h.match(/^Bearer\s+(.+)$/i);
  if (!m || m[1] !== config.apiToken) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  next();
};

const api = express.Router();
api.use(auth);

api.get('/author/', (req, res) => {
  res.json({ login: config.ownerLogin, fullName: config.ownerFullName });
});

api.post('/tasks/', async (req, res, next) => {
  try {
    const { title, runId } = req.body;
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 200) {
      return res.status(400).json({ error: 'title invalid' });
    }
    if (typeof runId !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(runId)) {
      return res.status(400).json({ error: 'runId invalid' });
    }
    const task = await db.createTask({
      ownerLogin: config.ownerLogin,
      title: title.trim(),
      runId,
    });
    res.status(201).json(task);
  } catch (e) { next(e); }
});

api.get('/tasks/', async (req, res, next) => {
  try {
    const { runId } = req.query;
    if (!runId || !/^[A-Za-z0-9_-]{1,64}$/.test(runId)) {
      return res.status(400).json({ error: 'runId invalid' });
    }
    const list = await db.listTasks(config.ownerLogin, runId);
    res.json(list);
  } catch (e) { next(e); }
});

api.get('/tasks/:id/', async (req, res, next) => {
  try {
    const t = await db.getTask(config.ownerLogin, req.params.id);
    if (!t) return res.status(404).json({ error: 'not found' });
    res.json(t);
  } catch (e) { next(e); }
});

api.patch('/tasks/:id/', async (req, res, next) => {
  try {
    const patch = {};
    if ('title' in req.body) {
      const t = req.body.title;
      if (typeof t !== 'string' || !t.trim() || t.trim().length > 200) {
        return res.status(400).json({ error: 'title invalid' });
      }
      patch.title = t.trim();
    }
    if ('done' in req.body) {
      if (typeof req.body.done !== 'boolean') {
        return res.status(400).json({ error: 'done must be boolean' });
      }
      patch.done = req.body.done;
    }
    if (Object.keys(patch).length === 0) {
      return res.status(400).json({ error: 'empty patch' });
    }
    const t = await db.updateTask(config.ownerLogin, req.params.id, patch);
    if (!t) return res.status(404).json({ error: 'not found' });
    res.json(t);
  } catch (e) { next(e); }
});

api.delete('/tasks/:id/', async (req, res, next) => {
  try {
    const ok = await db.deleteTask(config.ownerLogin, req.params.id);
    if (!ok) return res.status(404).json({ error: 'not found' });
    res.status(204).end();
  } catch (e) { next(e); }
});

app.use('/api', api);

// обработчик ошибок
app.use((err, req, res, next) => {
  console.error(err);
  if (err.isDb) return res.status(503).json({ error: 'database error' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid JSON' });
  res.status(500).json({ error: 'internal error' });
});

app.listen(config.port, '0.0.0.0', () => console.log(`listening on ${config.port}`));
