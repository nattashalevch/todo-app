const { Pool } = require('pg');
const crypto = require('crypto');
const { databaseUrl } = require('./config');

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false }  // нужно для Supabase
});
pool.on('error', (e) => console.error('pg pool error', e));

function dbErr(e) { e.isDb = true; return e; }

function toApi(row) {
  return {
    id: row.id,
    ownerLogin: row.owner_login,
    title: row.title,
    done: row.done,
    runId: row.run_id,
    createdAt: row.created_at.toISOString(),
  };
}

async function createTask({ ownerLogin, title, runId }) {
  const id = crypto.randomUUID();
  try {
    const { rows } = await pool.query(
      `INSERT INTO tasks (id, owner_login, title, done, run_id)
       VALUES ($1,$2,$3,false,$4) RETURNING *`,
      [id, ownerLogin, title, runId]
    );
    return toApi(rows[0]);
  } catch (e) { throw dbErr(e); }
}

async function listTasks(ownerLogin, runId) {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM tasks WHERE owner_login=$1 AND run_id=$2 ORDER BY created_at`,
      [ownerLogin, runId]
    );
    return rows.map(toApi);
  } catch (e) { throw dbErr(e); }
}

async function getTask(ownerLogin, id) {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM tasks WHERE owner_login=$1 AND id=$2`, [ownerLogin, id]
    );
    return rows[0] ? toApi(rows[0]) : null;
  } catch (e) { throw dbErr(e); }
}

async function updateTask(ownerLogin, id, patch) {
  const sets = [];
  const vals = [ownerLogin, id];
  let i = 3;
  if ('title' in patch) { sets.push(`title=$${i++}`); vals.push(patch.title); }
  if ('done' in patch) { sets.push(`done=$${i++}`); vals.push(patch.done); }
  try {
    const { rows } = await pool.query(
      `UPDATE tasks SET ${sets.join(', ')} WHERE owner_login=$1 AND id=$2 RETURNING *`,
      vals
    );
    return rows[0] ? toApi(rows[0]) : null;
  } catch (e) { throw dbErr(e); }
}

async function deleteTask(ownerLogin, id) {
  try {
    const { rowCount } = await pool.query(
      `DELETE FROM tasks WHERE owner_login=$1 AND id=$2`, [ownerLogin, id]
    );
    return rowCount > 0;
  } catch (e) { throw dbErr(e); }
}

module.exports = { pool, createTask, listTasks, getTask, updateTask, deleteTask };
