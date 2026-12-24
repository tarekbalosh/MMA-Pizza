/**
 * Generates a secure scrypt password hash and random session secret for /admin.
 * Usage:
 *   npm run admin:hash
 *   node scripts/hash-admin-password.mjs "YourStrongPassword"
 */

import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

async function main() {
  let password = process.argv[2];

  if (!password) {
    const rl = readline.createInterface({ input, output });
    try {
      password = await rl.question('Enter new admin password (min 4 chars): ');
    } finally {
      rl.close();
    }
  }

  if (!password || password.length < 4) {
    console.error('Error: Password must be at least 4 characters long.');
    process.exit(1);
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  const sessionSecret = crypto.randomBytes(32).toString('hex');

  console.log('\nCopy these into your .env.local or Vercel Environment Variables:\n');
  console.log(`ADMIN_PASSWORD_HASH="scrypt:${salt}:${hash}"`);
  console.log(`ADMIN_SESSION_SECRET="${sessionSecret}"`);
  console.log('\nNever commit these values to git.\n');
}

main();
