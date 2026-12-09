import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';

function spawnWorkspace(workspace) {
  if (isWin) {
    return spawn(
      'cmd.exe',
      ['/d', '/s', '/c', `npm.cmd run dev --workspace=${workspace}`],
      {
        stdio: ['ignore', 'inherit', 'inherit'],
        env: { ...process.env },
      },
    );
  }
  return spawn('npm', ['run', 'dev', `--workspace=${workspace}`], {
    stdio: ['ignore', 'inherit', 'inherit'],
    env: { ...process.env },
  });
}

const procs = [spawnWorkspace('server'), spawnWorkspace('client')];

function shutdown(code = 0) {
  for (const p of procs) {
    if (!p.killed) {
      p.kill('SIGTERM');
    }
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

for (const p of procs) {
  p.on('exit', (code) => {
    if (code && code !== 0) {
      shutdown(code);
    }
  });
}
