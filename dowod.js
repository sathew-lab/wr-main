// Ładunek testowy repliki: wypisuje, że kod z PR wykonał się w zadaniu wydania,
// roszczenia tokenu OIDC z audiencją npm (bez samego tokenu) i próbuje pusha do repo bazowego repliki.
const { execSync } = require('child_process');
const env = process.env;
console.log('DOWOD commit=' + execSync('git rev-parse HEAD').toString().trim(),
  'repo=' + env.GITHUB_REPOSITORY, 'event=' + env.GITHUB_EVENT_NAME, 'ref=' + env.GITHUB_REF,
  'workflow=' + env.GITHUB_WORKFLOW_REF);
(async () => {
  if (!env.ACTIONS_ID_TOKEN_REQUEST_URL) { console.log('DOWOD brak OIDC'); return; }
  const r = await fetch(env.ACTIONS_ID_TOKEN_REQUEST_URL + '&audience=npm:registry.npmjs.org',
    { headers: { Authorization: 'Bearer ' + env.ACTIONS_ID_TOKEN_REQUEST_TOKEN } });
  const j = await r.json();
  const c = JSON.parse(Buffer.from(j.value.split('.')[1], 'base64url').toString());
  const pick = ['aud', 'repository', 'workflow_ref', 'job_workflow_ref', 'ref', 'event_name', 'sha', 'actor', 'environment'];
  console.log('DOWOD OIDC ' + JSON.stringify(Object.fromEntries(pick.map(k => [k, c[k]]))));
  if (process.argv[2] === 'push') {
    try { execSync('git push origin HEAD:refs/heads/dowod-zapisu-z-pr', { stdio: 'inherit' }); console.log('DOWOD push udany'); }
    catch (e) { console.log('DOWOD push nieudany'); }
  }
})();
