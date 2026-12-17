'use strict';

// 统一图标入口：界面图标优先来自本地 Lucide SVG sprite，品牌标识与语言旗帜来自项目自有 sprite。
// 图标只作为视觉辅助（aria-hidden），可交互控件继续通过 aria-label / title 或可见文字描述含义。
(function (root) {
  const SPRITES = Object.freeze({
    lucide: '/vendor/lucide/sprite.svg',
    att: '/vendor/att-icons.svg',
  });

  const CUSTOM_ICONS = Object.freeze({
    brand: { sprite: 'att', id: 'brand-mark', viewBox: '0 0 32 32', className: 'brand-svg' },
    'flag-zh': { sprite: 'att', id: 'flag-cn', viewBox: '0 0 24 16', className: 'flag-svg' },
    'flag-en': { sprite: 'att', id: 'flag-gb', viewBox: '0 0 24 16', className: 'flag-svg' },
    'flag-ja': { sprite: 'att', id: 'flag-jp', viewBox: '0 0 24 16', className: 'flag-svg' },
    'flag-fr': { sprite: 'att', id: 'flag-fr', viewBox: '0 0 24 16', className: 'flag-svg' },
    'flag-de': { sprite: 'att', id: 'flag-de', viewBox: '0 0 24 16', className: 'flag-svg' },
    'flag-es': { sprite: 'att', id: 'flag-es', viewBox: '0 0 24 16', className: 'flag-svg' },
  });

  const SAFE_NAME = /^[a-z0-9-]+$/;

  function uiIcon(name, className = '') {
    const requested = String(name ?? '')
      .trim()
      .toLowerCase();
    const custom = CUSTOM_ICONS[requested];
    const extraClass = String(className ?? '')
      .replace(/[^a-zA-Z0-9 _-]/g, '')
      .trim();

    if (custom) {
      const classes = ['ui-icon', custom.className, extraClass].filter(Boolean).join(' ');
      return `<svg class="${classes}" width="16" height="16" viewBox="${custom.viewBox}" aria-hidden="true" focusable="false"><use href="${SPRITES[custom.sprite]}#${custom.id}"></use></svg>`;
    }

    const lucideName = SAFE_NAME.test(requested) ? requested : 'circle-alert';
    const classes = ['ui-icon', extraClass].filter(Boolean).join(' ');
    return `<svg class="${classes}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><use href="${SPRITES.lucide}#${lucideName}"></use></svg>`;
  }

  function escapeLabel(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setIconLabel(element, iconName, label) {
    if (!element) return;
    const text = String(label ?? '');
    element.innerHTML = uiIcon(iconName) + (text ? `<span class="btn-label">${escapeLabel(text)}</span>` : '');
  }

  root.uiIcon = uiIcon;
  root.setIconLabel = setIconLabel;
  root.ATTIcons = Object.freeze({
    library: 'Lucide',
    version: '1.94.0',
    sprites: SPRITES,
    icon: uiIcon,
    setLabel: setIconLabel,
  });
})(typeof window !== 'undefined' ? window : globalThis);
