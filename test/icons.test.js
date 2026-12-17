'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const publicDir = path.join(root, 'public');

function loadIcons() {
  const context = { window: null };
  context.window = context;
  vm.createContext(context);
  const source = fs.readFileSync(path.join(publicDir, 'js', 'icons.js'), 'utf8');
  vm.runInContext(source, context, { filename: 'icons.js' });
  return context;
}

test('icons.js 使用本地 Lucide sprite 生成 SVG 图标', () => {
  const { uiIcon } = loadIcons();
  const markup = uiIcon('dices', 'welcome-action-arrow');
  assert.match(markup, /class="ui-icon welcome-action-arrow"/);
  assert.match(markup, /<use href="\/vendor\/lucide\/sprite\.svg#dices"><\/use>/);
  assert.match(markup, /aria-hidden="true"/);
  assert.match(markup, /stroke="currentColor"/);
});

test('icons.js 支持项目自有品牌图标与语言旗帜 SVG', () => {
  const { uiIcon } = loadIcons();
  const brand = uiIcon('brand');
  assert.match(brand, /\/vendor\/att-icons\.svg#brand-mark/);
  assert.match(brand, /viewBox="0 0 32 32"/);
  assert.match(brand, /brand-svg/);

  for (const [name, id] of [
    ['flag-zh', 'flag-cn'],
    ['flag-en', 'flag-gb'],
    ['flag-ja', 'flag-jp'],
    ['flag-fr', 'flag-fr'],
    ['flag-de', 'flag-de'],
    ['flag-es', 'flag-es'],
  ]) {
    const markup = uiIcon(name);
    assert.match(markup, new RegExp(`/vendor/att-icons\\.svg#${id}`));
    assert.match(markup, /viewBox="0 0 24 16"/);
  }
});

test('icons.js 对非法图标名回退且 setIconLabel 转义可见文案', () => {
  const ctx = loadIcons();
  const fallback = ctx.uiIcon('../../evil" onload="x');
  assert.match(fallback, /#circle-alert"/);
  assert.doesNotMatch(fallback, /evil|onload/);

  const target = { innerHTML: '' };
  ctx.setIconLabel(target, 'plus', '<b>新增</b>');
  assert.match(target.innerHTML, /#plus"/);
  assert.match(target.innerHTML, /<span class="btn-label">&lt;b&gt;新增&lt;\/b&gt;<\/span>/);
  assert.doesNotMatch(target.innerHTML, /<b>新增<\/b>/);
});

test('前端界面不再输出 emoji，符号图标统一由 SVG 提供', () => {
  const files = [
    path.join(publicDir, 'index.html'),
    path.join(publicDir, 'panel.html'),
    ...fs
      .readdirSync(path.join(publicDir, 'js'))
      .filter((name) => name.endsWith('.js'))
      .map((name) => path.join(publicDir, 'js', name)),
  ];
  const isEmojiCodePoint = (codePoint) =>
    (codePoint >= 0x1f000 && codePoint <= 0x1faff) ||
    (codePoint >= 0x2600 && codePoint <= 0x27bf) ||
    (codePoint >= 0x2b00 && codePoint <= 0x2bff) ||
    codePoint === 0xfe0f ||
    codePoint === 0x200d;
  const hasEmoji = (text) => {
    for (const char of text) {
      if (isEmojiCodePoint(char.codePointAt(0))) return true;
    }
    return false;
  };
  for (const file of files) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, index) => {
      assert.equal(hasEmoji(line), false, `${path.relative(root, file)}:${index + 1} 不应包含 emoji`);
    });
  }
});

test('静态 HTML 与脚本引用的图标都存在于本地 sprite', () => {
  const lucide = fs.readFileSync(path.join(publicDir, 'vendor', 'lucide', 'sprite.svg'), 'utf8');
  const custom = fs.readFileSync(path.join(publicDir, 'vendor', 'att-icons.svg'), 'utf8');
  const lucideIds = new Set([...lucide.matchAll(/<symbol id="([^"]+)"/g)].map((match) => match[1]));
  const customIds = new Set([...custom.matchAll(/<symbol id="([^"]+)"/g)].map((match) => match[1]));

  const sources = [
    fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8'),
    fs.readFileSync(path.join(publicDir, 'panel.html'), 'utf8'),
    ...fs
      .readdirSync(path.join(publicDir, 'js'))
      .filter((name) => name.endsWith('.js'))
      .map((name) => fs.readFileSync(path.join(publicDir, 'js', name), 'utf8')),
  ].join('\n');

  for (const match of sources.matchAll(/\/vendor\/lucide\/sprite\.svg#([a-z0-9-]+)/g)) {
    assert.ok(lucideIds.has(match[1]), `Lucide 缺少图标 ${match[1]}`);
  }
  for (const match of sources.matchAll(/\/vendor\/att-icons\.svg#([a-z0-9-]+)/g)) {
    assert.ok(customIds.has(match[1]), `自有 sprite 缺少图标 ${match[1]}`);
  }
  for (const name of ['brand-mark', 'flag-cn', 'flag-gb', 'flag-jp', 'flag-fr', 'flag-de', 'flag-es']) {
    assert.ok(customIds.has(name), `自有 sprite 缺少 ${name}`);
  }
});

test('index.html 在 core.js 之后加载 icons.js，并提供本地图标资源', () => {
  const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  const coreAt = html.indexOf('src="js/core.js"');
  const iconsAt = html.indexOf('src="js/icons.js"');
  const themeAt = html.indexOf('src="js/theme.js"');
  assert.ok(coreAt > 0 && iconsAt > coreAt && themeAt > iconsAt);
  assert.ok(fs.existsSync(path.join(publicDir, 'vendor', 'lucide', 'LICENSE')));
  assert.ok(fs.existsSync(path.join(publicDir, 'favicon.svg')));
});
