import { test } from "node:test";
import assert from "node:assert/strict";
import { renderMarkdown as md } from "../assets/js/markdown.mjs";

test("raw script is escaped", () => {
  const out = md("<script>alert(1)</script>");
  assert.match(out, /&lt;script&gt;/);
  assert.doesNotMatch(out, /<script/);
});

test("img tags are escaped", () => {
  assert.doesNotMatch(md('<img src=x onerror="alert(1)">'), /<img/);
});

test("javascript: links become text", () => {
  const out = md("[x](javascript:alert(1))");
  assert.doesNotMatch(out, /href/);
  assert.match(out, /x/);
});

test("https links are kept with rel=noopener", () => {
  assert.match(md("[x](https://a.b)"), /<a href="https:\/\/a\.b" rel="noopener">x<\/a>/);
});

test("quotes in an href are escaped", () => {
  assert.doesNotMatch(md('[x](https://a.b/"onmouseover=alert(1))'), /href="https:\/\/a\.b\/"on/);
});

test("images render as links", () => {
  const out = md("![shot](https://a.b/s.png)");
  assert.doesNotMatch(out, /<img/);
  assert.match(out, /<a href="https:\/\/a\.b\/s\.png" rel="noopener">shot<\/a>/);
});

test("headings shift down two levels", () => {
  assert.equal(md("# Title"), "<h3>Title</h3>");
  assert.equal(md("### Small"), "<h5>Small</h5>");
});

test("lists render", () => {
  assert.equal(md("- one\n- two"), "<ul><li>one</li><li>two</li></ul>");
  assert.equal(md("* one"), "<ul><li>one</li></ul>");
});

test("paragraphs and inline formatting", () => {
  assert.equal(md("Hello **big** *small* `code`"), "<p>Hello <strong>big</strong> <em>small</em> <code>code</code></p>");
  assert.equal(md("a\n\nb"), "<p>a</p><p>b</p>");
});

test("fenced code keeps < escaped and is not formatted", () => {
  assert.equal(md("```\n<b>**x**</b>\n```"), "<pre><code>&lt;b&gt;**x**&lt;/b&gt;</code></pre>");
});
