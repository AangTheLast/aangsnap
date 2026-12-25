// Run: node test.js
const assert = require('assert');
const html = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
const { videoId, appLink, canAutoOpen, sign, verify } = new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1] + '; return { videoId, appLink, canAutoOpen, sign, verify };')();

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
assert(!appLink(id, 'Linux; Android 15 Instagram', 5).includes('fallback'));
assert.strictEqual(appLink(id, 'Linux; Android 15 Chrome', 5), 'vnd.youtube:' + id);
assert(!canAutoOpen('Linux; Android 15 Chrome') && canAutoOpen('Linux; Android 15 Instagram') && canAutoOpen('iPhone Instagram'));
assert(appLink(id, 'Macintosh', 0).startsWith('https://'));

(async () => {
  const makeKeys = () => require('crypto').generateKeyPairSync('ec', {
    namedCurve: 'P-256', publicKeyEncoding: { type: 'spki', format: 'der' }, privateKeyEncoding: { type: 'pkcs8', format: 'der' },
  });
  const owner = makeKeys(), stranger = makeKeys();
  const publicKey = owner.publicKey.toString('base64url');
  const signature = await sign(id, owner.privateKey.toString('base64url'));
  assert(await verify(id, signature, publicKey));
  assert(!await verify('aaaaaaaaaaa', signature, publicKey), 'signature reused for another video');
  assert(!await verify(id, await sign(id, stranger.privateKey.toString('base64url')), publicKey), 'stranger key');
  assert(!await verify(id, '', publicKey) && !await verify(id, '%%%', publicKey), 'missing or broken signature');
  console.log('ok');
})();
