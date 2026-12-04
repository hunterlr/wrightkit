/**
 * Run the Cloudflare Pages deployment.
 *
 * deploy.sh does this in bash, and bash is not available on this machine, so
 * the same steps run here in Node. The credential parsing is deliberately
 * identical: the file uses full-width colons, awk is not present to do the
 * split, and an unmatched line yields an empty string rather than an error,
 * which would otherwise continue with blank credentials and fail at wrangler
 * with an unreadable message.
 *
 * The token and account id are never written to stdout or to the log.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CRED = path.join(ROOT, 'cloudflare.txt');

if (!fs.existsSync(CRED)) {
  console.error('错误：找不到 cloudflare.txt，部署中止');
  process.exit(1);
}

/** Match the awk patterns: the line containing 账户 / 令牌, split on : or ：. */
function field(label) {
  const text = fs.readFileSync(CRED, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    if (!line.includes(label)) continue;
    const parts = line.split(/[:：]/);
    if (parts.length < 2) continue;
    return parts[1].replace(/\s+/g, '');
  }
  return '';
}

const account = field('账户');
const token = field('令牌');

if (!account || !token) {
  console.error('错误：无法从 cloudflare.txt 解析凭据（account/token 为空）');
  console.error('请确认该文件为 UTF-8 编码，格式为「账户：xxx」「令牌：xxx」');
  process.exit(1);
}

console.log('=== 凭据读取完成，正在验证... ===');

const env = {
  ...process.env,
  CLOUDFLARE_API_TOKEN: token,
  CLOUDFLARE_ACCOUNT_ID: account,
  LC_ALL: 'C.UTF-8',
  LANG: 'C.UTF-8',
};

function run(label, args, tail) {
  console.log(`\n=== ${label} ===`);
  const r = spawnSync('npx', args, { cwd: ROOT, env, shell: true, encoding: 'utf8' });
  const out = `${r.stdout || ''}${r.stderr || ''}`;
  const lines = out.trim().split(/\r?\n/);
  console.log(lines.slice(-(tail || 15)).join('\n'));
  return r.status === 0;
}

if (!run('wrangler whoami', ['wrangler', 'whoami'], 5)) {
  console.error('错误：Cloudflare 凭据无效，部署已中止');
  process.exit(1);
}

console.log('\n=== 开始部署到 Cloudflare Pages ===');
const ok = run('pages deploy', ['wrangler', 'pages', 'deploy', 'out', '--project-name', 'wrightkit'], 20);

if (!ok) {
  console.error('\n部署失败');
  process.exit(1);
}
console.log('\n部署完成');