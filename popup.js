const previewEl = document.getElementById('preview');
const metaEl = document.getElementById('meta');
const tokenBadgeEl = document.getElementById('tokenBadge');
const statusEl = document.getElementById('status');
const frontmatterToggle = document.getElementById('frontmatterToggle');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');

let extracted = { title: '', url: '', markdown: '' };

function estimateTokens(text) {
  if (!text) return 0;
  const cjk = (text.match(/[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/g) || []).length;
  const rest = Math.max(0, text.length - cjk);
  return Math.max(1, Math.ceil(cjk * 0.85 + rest / 4));
}

function formatTokens(n) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

function buildOutput() {
  const body = `# ${extracted.title}\n\n${extracted.markdown}`;
  if (!frontmatterToggle.checked) {
    return body;
  }
  const date = new Date().toISOString().slice(0, 10);
  const safeTitle = extracted.title.replace(/"/g, '\\"');
  return `---\ntitle: "${safeTitle}"\nsource: "${extracted.url}"\nclipped: "${date}"\n---\n\n${body}`;
}

function render() {
  const output = buildOutput();
  previewEl.value = output;
  const tokens = estimateTokens(output);
  tokenBadgeEl.textContent = `~${formatTokens(tokens)} tok`;
  metaEl.textContent = `${extracted.title} (${output.length.toLocaleString()} chars)`;
}

async function init() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      metaEl.textContent = 'No active tab found.';
      return;
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['extractor.js'],
    });

    if (results?.[0]?.result) {
      extracted = results[0].result;
      render();
    } else {
      metaEl.textContent = 'Unable to extract this page (restricted browser page).';
    }
  } catch (err) {
    metaEl.textContent = `Extraction failed: ${err.message}`;
  }
}

frontmatterToggle.addEventListener('change', render);

copyBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(previewEl.value);
  statusEl.textContent = 'Copied Markdown to clipboard!';
  setTimeout(() => {
    statusEl.textContent = '';
  }, 2000);
});

downloadBtn.addEventListener('click', () => {
  const slug = (extracted.title || 'clipped-page')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  const blob = new Blob([previewEl.value], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug || 'page'}.md`;
  a.click();
  URL.revokeObjectURL(url);
  statusEl.textContent = `Downloaded ${a.download}`;
});

init();
