// Notification management (decision 18): in-app only, stored in MySQL, created inside the caller's transaction
// so it becomes visible only after COMMIT. The message is stored as JSON {key, p} so the browser can show it
// in Arabic or English.
export async function notify(conn, recipientId, key, params = {}) {
  const [rows] = await conn.query('SELECT status FROM accounts WHERE account_id = ?', [recipientId]);
  if (!rows.length || rows[0].status === 'Deleted') return null;
  const [res] = await conn.query(
    'INSERT INTO notifications (recipient_id, message) VALUES (?, ?)',
    [recipientId, JSON.stringify({ key, p: params })]
  );
  return res.insertId;
}
