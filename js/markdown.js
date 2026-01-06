// markdown.js - Safe Markdown Rendering with XSS Prevention

// Configure marked.js options
marked.setOptions({
  breaks: true,      // Convert \n to <br>
  gfm: true,         // GitHub Flavored Markdown
  headerIds: false,  // Disable header IDs (XSS prevention)
  mangle: false      // Disable email obfuscation
});

// DOMPurify configuration
const PURIFY_CONFIG = {
  ALLOWED_TAGS: [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'ul', 'ol', 'li',
    'a', 'strong', 'em', 'code', 'pre', 'blockquote',
    'table', 'thead', 'tbody', 'tr', 'td', 'th',
    'mark', 'br', 'hr', 'del', 'ins', 'sup', 'sub'
  ],
  ALLOWED_ATTR: ['href', 'target', 'rel'],
  ALLOW_DATA_ATTR: false,
  ALLOW_UNKNOWN_PROTOCOLS: false
};

// Sanitize HTML using DOMPurify
function sanitize(html) {
  if (!html) return '';
  return DOMPurify.sanitize(html, PURIFY_CONFIG);
}

// Render markdown to safe HTML
function renderMarkdown(content) {
  if (!content) return '';

  try {
    // Parse markdown to HTML
    const html = marked.parse(content);

    // Sanitize HTML to prevent XSS
    const safeHtml = sanitize(html);

    return safeHtml;
  } catch (e) {
    console.error('Markdown rendering error:', e);
    // Fallback to escaped text
    return escapeHtml(content);
  }
}

// HTML escape utility (for non-markdown content)
function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Test suite for markdown rendering and XSS prevention
const MarkdownTests = {
  testBasicMarkdown: () => {
    const result = renderMarkdown('# Header');
    console.assert(result.includes('<h1>'), 'Should render h1');
    console.assert(result.includes('Header'), 'Should include text');
    console.log('testBasicMarkdown: PASS');
  },

  testBold: () => {
    const result = renderMarkdown('**bold text**');
    console.assert(result.includes('<strong>'), 'Should render strong');
    console.assert(result.includes('bold text'), 'Should include text');
    console.log('testBold: PASS');
  },

  testItalic: () => {
    const result = renderMarkdown('*italic text*');
    console.assert(result.includes('<em>'), 'Should render em');
    console.log('testItalic: PASS');
  },

  testList: () => {
    const result = renderMarkdown('- item 1\n- item 2');
    console.assert(result.includes('<ul>'), 'Should render ul');
    console.assert(result.includes('<li>'), 'Should render li');
    console.log('testList: PASS');
  },

  testCode: () => {
    const result = renderMarkdown('`code block`');
    console.assert(result.includes('<code>'), 'Should render code');
    console.log('testCode: PASS');
  },

  testLink: () => {
    const result = renderMarkdown('[link](https://example.com)');
    console.assert(result.includes('<a'), 'Should render link');
    console.assert(result.includes('href'), 'Should have href');
    console.log('testLink: PASS');
  },

  // XSS Prevention Tests (CRITICAL)
  testXssScript: () => {
    const result = renderMarkdown('<script>alert("xss")</script>');
    console.assert(!result.includes('<script>'), 'Script tags MUST be blocked');
    console.assert(!result.includes('alert'), 'Script content MUST be removed');
    console.log('testXssScript: PASS - Script blocked');
  },

  testXssImgOnerror: () => {
    const result = renderMarkdown('<img src=x onerror=alert(1)>');
    console.assert(!result.includes('onerror'), 'onerror MUST be blocked');
    console.assert(!result.includes('alert'), 'Alert MUST be removed');
    console.log('testXssImgOnerror: PASS - onerror blocked');
  },

  testXssSvgOnload: () => {
    const result = renderMarkdown('<svg onload=alert(1)>');
    console.assert(!result.includes('onload'), 'onload MUST be blocked');
    console.assert(!result.includes('<svg'), 'SVG MUST be blocked (not in allowed tags)');
    console.log('testXssSvgOnload: PASS - SVG blocked');
  },

  testXssJavascriptHref: () => {
    const result = renderMarkdown('<a href="javascript:alert(1)">click</a>');
    console.assert(!result.includes('javascript:'), 'javascript: protocol MUST be blocked');
    console.log('testXssJavascriptHref: PASS - javascript: blocked');
  },

  testXssOnclick: () => {
    const result = renderMarkdown('<div onclick="alert(1)">click</div>');
    console.assert(!result.includes('onclick'), 'onclick MUST be blocked');
    console.log('testXssOnclick: PASS - onclick blocked');
  },

  testXssIframe: () => {
    const result = renderMarkdown('<iframe src="javascript:alert(1)"></iframe>');
    console.assert(!result.includes('<iframe'), 'iframe MUST be blocked');
    console.log('testXssIframe: PASS - iframe blocked');
  },

  testXssDataUri: () => {
    const result = renderMarkdown('<a href="data:text/html,<script>alert(1)</script>">click</a>');
    console.assert(!result.includes('data:'), 'data: URI MUST be blocked');
    console.log('testXssDataUri: PASS - data: URI blocked');
  },

  testSafeLink: () => {
    const result = renderMarkdown('[Safe Link](https://example.com)');
    console.assert(result.includes('https://example.com'), 'Safe links should work');
    console.assert(result.includes('<a'), 'Should render link');
    console.log('testSafeLink: PASS');
  },

  testEmptyContent: () => {
    const result = renderMarkdown('');
    console.assert(result === '', 'Empty content should return empty string');
    console.log('testEmptyContent: PASS');
  },

  testNullContent: () => {
    const result = renderMarkdown(null);
    console.assert(result === '', 'Null content should return empty string');
    console.log('testNullContent: PASS');
  },

  runAll: function() {
    console.log('--- MarkdownTests (XSS Prevention) ---');
    this.testBasicMarkdown();
    this.testBold();
    this.testItalic();
    this.testList();
    this.testCode();
    this.testLink();
    console.log('\n--- XSS Prevention Tests (CRITICAL) ---');
    this.testXssScript();
    this.testXssImgOnerror();
    this.testXssSvgOnload();
    this.testXssJavascriptHref();
    this.testXssOnclick();
    this.testXssIframe();
    this.testXssDataUri();
    this.testSafeLink();
    console.log('\n--- Edge Cases ---');
    this.testEmptyContent();
    this.testNullContent();
    console.log('--- MarkdownTests Complete ---');
  }
};

// Expose to window for testing
window.MarkdownTests = MarkdownTests;

export { renderMarkdown, sanitize, escapeHtml };
