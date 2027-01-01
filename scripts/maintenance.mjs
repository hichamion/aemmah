#!/usr/bin/env node
/**
 * Maintenance switch of the Supabase API (supabase/migrations/…_operations.sql): while on, the site shows
 * everything but cannot save (a «maintenance» message). Used before restoring a backup or rolling back.
 *
 *   node scripts/maintenance.mjs on|off|status
 *
 * Environment: SUPABASE_URL, SUPABASE_SECRET_KEY
 */
import { supabaseAdmin } from './lib/admin-clients.mjs';

const mode = process.argv[2];
if (!['on', 'off', 'status'].includes(mode)) {
  console.error('Usage: node scripts/maintenance.mjs on|off|status');
  process.exit(1);
}
const db = supabaseAdmin();
if (mode !== 'status') await db.saveState('maintenance:read-only', { on: mode === 'on', at: new Date().toISOString() });
console.log(`maintenance (read-only API): ${(await db.rpc('usage_report')).readOnly ? 'ON' : 'off'}`);
