// Run: node test.js
const assert = require('assert');
const html = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
const { videoId, appLink, sign, verify } = new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1] + '; return { videoId, appLink, sign, verify };')();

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
assert.strictEqual(appLink(id, 'Linux; Android 15 Chrome', 5), `intent:${id}#Intent;scheme=vnd.youtube;package=com.google.android.youtube;end`);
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
  // A real shared link. If this fails, PUBLIC_KEY changed and every link already in a Story is broken.
  const livePublicKey = html.match(/PUBLIC_KEY = '([^']+)'/)[1];
  assert(await verify(id, 'AJwnqYAezQse73hHXEiGBaAiQirMzjomJCcB1Gv10rCYWDoBykctpUn6L4Fmha1h_U_rXS128El-Xe4Yu0_rlg', livePublicKey), 'old links stopped working');
  console.log('ok');
})();
