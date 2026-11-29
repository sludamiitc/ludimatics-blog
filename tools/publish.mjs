/**
 * 发布 / 撤回
 *
 *   node tools/publish.mjs status
 *   node tools/publish.mjs publish <slug>
 *   node tools/publish.mjs unpublish <slug>
 *
 * 权威只有一条：文件在哪个目录。
 *   articles/  → 构建时存在，线上可见
 *   drafts/    → 构建时不存在，只有本机 dev 能看到（和正式文章完全一样地渲染）
 *
 * 所以"发布"就是一次文件移动。本工具只是顺手把 meta.status 改成对应标签，
 * 那个字段不参与任何判断 —— 直接用资源管理器拖文件效果一样。
 * 归属（进哪几个列表、列表内编号）写在文章自己的 meta.lists 里，本工具不碰。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARTICLE_EXTS } from './registry.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARTICLES = path.join(ROOT, 'articles');
const DRAFTS = path.join(ROOT, 'drafts');

const args = process.argv.slice(2);
const cmd = args[0];

const setStatus = (source, status) => source.replace(/status:\s*'(published|draft)'/, `status: '${status}'`);

/** 扫一个目录，返回 [{ slug, file }]；后缀 .astro / .mdx 一视同仁 */
function scan(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const file of fs.readdirSync(dir)) {
    if (file.startsWith('_')) continue;
    const ext = ARTICLE_EXTS.find((e) => file.endsWith(e));
    if (ext) out.push({ slug: file.slice(0, -ext.length), file });
  }
  return out.sort((a, b) => (a.slug < b.slug ? -1 : 1));
}

function status() {
  const pub = scan(ARTICLES);
  const dra = scan(DRAFTS);
  const fmt = (xs) => xs.map((x) => x.file).join(', ');
  console.log(`公开：${pub.length} 篇  ${fmt(pub)}`);
  console.log(`私有：${dra.length} 篇  ${fmt(dra)}`);
}

function publish(slug) {
  const hit = scan(DRAFTS).find((x) => x.slug === slug);
  if (!hit) {
    const already = scan(ARTICLES).find((x) => x.slug === slug);
    if (already) {
      console.log(`已经在公开区：articles/${already.file}`);
      return;
    }
    console.error(`找不到 drafts/${slug}.astro 或 drafts/${slug}.mdx`);
    process.exit(1);
  }

  const dst = path.join(ARTICLES, hit.file);
  fs.mkdirSync(ARTICLES, { recursive: true });
  fs.writeFileSync(dst, setStatus(fs.readFileSync(path.join(DRAFTS, hit.file), 'utf8'), 'published'), 'utf8');
  fs.unlinkSync(path.join(DRAFTS, hit.file));

  console.log(`已发布：drafts/${hit.file} → articles/${hit.file}`);
  console.log('归属：由文章 meta.lists 决定；没写就只出现在 LIST');
  console.log('下一步：pnpm gen 校验 + 构建');
}

function unpublish(slug) {
  const hit = scan(ARTICLES).find((x) => x.slug === slug);
  if (!hit) {
    console.error(`公开区没有 articles/${slug}.astro 或 articles/${slug}.mdx`);
    process.exit(1);
  }

  const dst = path.join(DRAFTS, hit.file);
  fs.mkdirSync(DRAFTS, { recursive: true });
  fs.writeFileSync(dst, setStatus(fs.readFileSync(path.join(ARTICLES, hit.file), 'utf8'), 'draft'), 'utf8');
  fs.unlinkSync(path.join(ARTICLES, hit.file));

  console.log(`已撤回：articles/${hit.file} → drafts/${hit.file}`);
  console.log('下一步：pnpm gen 校验 + 构建');
}

if (cmd === 'status') status();
else if (cmd === 'publish' && args[1]) publish(args[1]);
else if (cmd === 'unpublish' && args[1]) unpublish(args[1]);
else {
  console.log('用法：');
  console.log('  node tools/publish.mjs status');
  console.log('  node tools/publish.mjs publish <slug>');
  console.log('  node tools/publish.mjs unpublish <slug>');
}
