/**
 * 注入到当前活动标签页执行的正文提取与 HTML -> Markdown 转换器。
 */
(() => {
  const SKIP_TAGS = new Set([
    'SCRIPT',
    'STYLE',
    'NOSCRIPT',
    'SVG',
    'IFRAME',
    'NAV',
    'FOOTER',
    'ASIDE',
    'BUTTON',
    'FORM',
  ]);

  function detectCodeLang(el) {
    const cls = `${el.className || ''} ${el.parentElement?.className || ''}`;
    const match = cls.match(/(?:language|lang)-([a-z0-9_+#-]+)/i);
    return match ? match[1].toLowerCase() : '';
  }

  function convertTable(table) {
    const rows = Array.from(table.querySelectorAll('tr'));
    if (rows.length === 0) return '';
    const matrix = rows.map((tr) =>
      Array.from(tr.querySelectorAll('th, td')).map((cell) =>
        (cell.textContent || '').replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|')
      )
    );
    const colCount = Math.max(...matrix.map((r) => r.length), 1);
    const pad = (row) => [...row, ...Array(Math.max(0, colCount - row.length)).fill('')];
    const header = pad(matrix[0]);
    const divider = Array(colCount).fill('---');
    const body = matrix.slice(1).map(pad);
    const lines = [
      `| ${header.join(' | ')} |`,
      `| ${divider.join(' | ')} |`,
      ...body.map((r) => `| ${r.join(' | ')} |`),
    ];
    return `\n\n${lines.join('\n')}\n\n`;
  }

  function nodeToMarkdown(node, listDepth = 0) {
    if (node.nodeType === Node.TEXT_NODE) {
      return (node.textContent || '').replace(/\s+/g, ' ');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const tag = node.tagName;
    if (SKIP_TAGS.has(tag)) {
      return '';
    }

    if (tag === 'PRE') {
      const codeEl = node.querySelector('code') || node;
      const lang = detectCodeLang(codeEl);
      const code = (codeEl.textContent || '').replace(/\n$/, '');
      const fence = code.includes('```') ? '````' : '```';
      return `\n\n${fence}${lang}\n${code}\n${fence}\n\n`;
    }

    if (tag === 'CODE') {
      const text = (node.textContent || '').trim();
      return text ? `\`${text}\`` : '';
    }

    if (tag === 'TABLE') {
      return convertTable(node);
    }

    if (tag === 'BR') {
      return '\n';
    }

    if (tag === 'HR') {
      return '\n\n---\n\n';
    }

    if (tag === 'IMG') {
      const alt = (node.getAttribute('alt') || '').trim();
      const src = node.getAttribute('src') || '';
      if (!src) return '';
      const absUrl = new URL(src, location.href).href;
      return `![${alt}](${absUrl})`;
    }

    const childrenMd = () =>
      Array.from(node.childNodes)
        .map((child) => nodeToMarkdown(child, listDepth))
        .join('');

    if (/^H[1-6]$/.test(tag)) {
      const level = Number(tag[1]);
      const text = childrenMd().trim();
      return text ? `\n\n${'#'.repeat(level)} ${text}\n\n` : '';
    }

    if (tag === 'P') {
      const text = childrenMd().trim();
      return text ? `\n\n${text}\n\n` : '';
    }

    if (tag === 'STRONG' || tag === 'B') {
      const text = childrenMd().trim();
      return text ? `**${text}**` : '';
    }

    if (tag === 'EM' || tag === 'I') {
      const text = childrenMd().trim();
      return text ? `*${text}*` : '';
    }

    if (tag === 'A') {
      const href = node.getAttribute('href');
      const text = childrenMd().trim();
      if (!href || href.startsWith('javascript:')) return text;
      try {
        const abs = new URL(href, location.href).href;
        return text ? `[${text}](${abs})` : abs;
      } catch {
        return text;
      }
    }

    if (tag === 'BLOCKQUOTE') {
      const text = childrenMd().trim();
      if (!text) return '';
      const quoted = text
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n');
      return `\n\n${quoted}\n\n`;
    }

    if (tag === 'UL' || tag === 'OL') {
      const items = Array.from(node.children)
        .filter((el) => el.tagName === 'LI')
        .map((li, idx) => {
          const bullet = tag === 'OL' ? `${idx + 1}. ` : '- ';
          const indent = '  '.repeat(listDepth);
          const content = Array.from(li.childNodes)
            .map((c) => nodeToMarkdown(c, listDepth + 1))
            .join('')
            .trim()
            .replace(/\n+/g, `\n${indent}  `);
          return `${indent}${bullet}${content}`;
        });
      return `\n\n${items.join('\n')}\n\n`;
    }

    return childrenMd();
  }

  const root =
    document.querySelector('article') ||
    document.querySelector('main') ||
    document.querySelector('[role="main"]') ||
    document.body;

  const rawMd = nodeToMarkdown(root)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    title: document.title || 'Untitled Page',
    url: location.href,
    markdown: rawMd,
  };
})();
