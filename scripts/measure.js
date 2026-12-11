// measure.js — peak RSS (parent + all descendants) for a command.
// Usage: node measure.js <command...>  e.g. node measure.js node scripts/test-pdfkit.js
// Polls /proc every 50 ms and reports the peak total RSS in MB.
const { spawn } = require('child_process');
const fs = require('fs');

const cmd = process.argv[2];
const args = process.argv.slice(3);
if (!cmd) { console.error('usage: node measure.js <command...>'); process.exit(2); }

function rssOf(pid) {
  try {
    const s = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
    const m = s.match(/^VmRSS:\s+(\d+)\s+kB/m);
    return m ? parseInt(m[1], 10) : 0;
  } catch { return 0; }
}
function childrenOf(pid) {
  const out = [];
  try {
    for (const name of fs.readdirSync('/proc')) {
      if (!/^\d+$/.test(name)) continue;
      try {
        const s = fs.readFileSync(`/proc/${name}/status`, 'utf8');
        const ppid = (s.match(/^PPid:\s+(\d+)/m) || [])[1];
        if (ppid && parseInt(ppid, 10) === pid) out.push(parseInt(name, 10));
      } catch { /* process gone */ }
    }
  } catch { /* ignore */ }
  return out;
}
function treePids(root) {
  const seen = new Set([root]);
  const queue = [root];
  while (queue.length) {
    const p = queue.shift();
    for (const c of childrenOf(p)) {
      if (!seen.has(c)) { seen.add(c); queue.push(c); }
    }
  }
  return [...seen];
}

const child = spawn(cmd, args, { stdio: 'inherit' });
let peakKB = 0;
const timer = setInterval(() => {
  const pids = treePids(child.pid);
  let total = 0;
  for (const p of pids) total += rssOf(p);
  if (total > peakKB) peakKB = total;
}, 50);

child.on('exit', (code) => {
  clearInterval(timer);
  const pids = treePids(child.pid);
  let total = 0;
  for (const p of pids) total += rssOf(p);
  if (total > peakKB) peakKB = total;
  console.log(JSON.stringify({ command: [cmd, ...args].join(' '), peakTotalRssMB: Math.round(peakKB / 1024), exitCode: code }));
  process.exit(code);
});
