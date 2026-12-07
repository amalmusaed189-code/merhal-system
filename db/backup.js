// Makes one backup set now (same as the daily 02:00 backup). Used by backup-now.bat / npm run backup.
// Note: when the website is running at the same time, changes are not paused during this manual backup;
// mysqldump --single-transaction still gives a consistent database copy.
import { runBackup, listSets, KEEP } from '../src/backup.js';
import path from 'node:path';
import { BACKUP_DIR } from '../src/lib/backupcrypt.js';

const r = await runBackup();
if (!r.ok) { console.error('Backup FAILED: ' + r.error); process.exit(1); }
console.log('Backup created: ' + r.file);
console.log(`Backup sets kept in ${path.join(BACKUP_DIR, 'sets')}: ${listSets().length} (maximum ${KEEP})`);
process.exit(0);
