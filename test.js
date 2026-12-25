// Run: node test.js
const assert = require('assert');
const html = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
const { videoId, appLink } = new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1] + '; return { videoId, appLink };')();

const id = 'D459-NhTpe4';
for (const url of [
  `https://youtu.be/${id}?si=abc`, `youtu.be/${id}`, `https://www.youtube.com/watch?app=desktop&v=${id}&t=5`,
  `https://m.youtube.com/watch?v=${id}`, `https://youtube.com/shorts/${id}?feature=share`, `https://www.youtube.com/live/${id}`,
]) assert.strictEqual(videoId(url), id, url);
for (const url of ['', 'hello', 'https://youtube.com/@CarryisLive', `https://evil.com/watch?v=${id}`, 'https://youtu.be/short'])
  assert.strictEqual(videoId(url), null, url);

assert(appLink(id, 'iPhone Instagram', 5).startsWith('youtube://'));
assert(appLink(id, 'Macintosh', 5).startsWith('youtube://'));
assert(appLink(id, 'Linux; Android 15 Instagram', 5).startsWith('intent://'));
assert(appLink(id, 'Macintosh', 0).startsWith('https://'));
console.log('ok');
