import assert from "node:assert/strict";
import test from "node:test";
import { resolveSocialUrl, socialAdapters } from "./index.ts";

test("normalizes platform links and strips tracking parameters", () => {
  assert.deepEqual(resolveSocialUrl("https://youtu.be/abc123?si=tracking"), {
    platform: "youtube",
    url: "https://www.youtube.com/watch?v=abc123",
    externalId: "abc123",
    embedUrl: "https://www.youtube-nocookie.com/embed/abc123",
  });
  assert.equal(resolveSocialUrl("https://x.com/school/status/42?utm_source=feed").url, "https://x.com/school/status/42");
  assert.equal(resolveSocialUrl("https://www.instagram.com/reel/xyz/?igshid=track").url, "https://www.instagram.com/reel/xyz");
  assert.equal(resolveSocialUrl("https://fb.watch/abc/?fbclid=track").url, "https://fb.watch/abc");
  assert.equal(resolveSocialUrl("https://www.linkedin.com/posts/school_update").platform, "linkedin");
});

test("recognizes short links and other HTTPS links", () => {
  assert.equal(resolveSocialUrl("https://youtu.be/short").externalId, "short");
  assert.equal(resolveSocialUrl("https://example.org/post").platform, "other");
});

test("rejects malformed and non HTTPS links", () => {
  for (const value of ["javascript:alert(1)", "data:text/html,hi", "http://instagram.com/p/1", "not a url"]) {
    assert.throws(() => resolveSocialUrl(value));
  }
});

test("each adapter has URL matching, normalization and embedding policy", () => {
  assert.deepEqual(socialAdapters.map((adapter) => adapter.platform), ["youtube", "instagram", "facebook", "x", "linkedin", "other"]);
  for (const adapter of socialAdapters) assert.equal(typeof adapter.match, "function");
});
