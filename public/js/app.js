/* ===== Merhal front end – start-up: language, session, first page, unread-notification badge ===== */
'use strict';
(async function boot() {
  applyLang();
  try {
    await loadSession();
  } catch (e) {
    /* the page shows a retry message if the server cannot be reached */
  }
  try {
    await getCities();
  } catch (e) {
    /* footer stays empty */
  }
  addEventListener('hashchange', render);
  await render();
  // Unread count for the bell icon (FR notifications). Background calls do not extend the idle timeout.
  setInterval(async () => {
    if (!me() || role() === 'admin' || document.hidden) return;
    try {
      const r = await GET('/notifications/unread-count', { background: true });
      if (me() && r.unread !== me().unread) {
        me().unread = r.unread;
        renderHeader();
      }
    } catch (e) {
      /* ignore */
    }
  }, 60000);
})();
