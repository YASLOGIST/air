import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const readme=readFileSync('README.md','utf8');
const workflow=readFileSync('.github/workflows/kinetic-readme.yml','utf8');
const branch='automation/air-kinetic-assets';
const raw='https://raw.githubusercontent.com/YASLOGIST/air/'+branch+'/assets/';
for(const name of ['github-snake.svg','github-snake-dark.svg']) {
  assert.ok(readme.includes(raw+name), 'README must load current '+name+' from data branch');
}
for(const name of ['zero-defect-gate.json','quality-latency.json','kinetic-refresh.json']) {
  assert.ok(readme.includes(raw+name), 'README badge click should resolve current '+name);
  const encoded=('https://raw.githubusercontent.com/YASLOGIST/air/'+branch+'/assets/'+name)
    .replaceAll(':','%3A').replaceAll('/','%2F');
  assert.ok(readme.includes(encoded), 'README Shields endpoint must read live '+name);
}
assert.ok(!readme.includes('air%2Fmain%2Fassets%2F'), 'Stale main branch badge URL');
assert.match(workflow,/if: github\.ref == 'refs\/heads\/main'/);
assert.ok(workflow.includes('git worktree add --detach'), 'Publisher must isolate data in a worktree');
assert.ok(workflow.includes('git fetch origin "refs/heads/$branch:refs/remotes/origin/$branch"'), 'Publisher must fetch its separate data branch');
assert.ok(workflow.includes('push origin "HEAD:refs/heads/$branch"'), 'Publisher must push only to data branch');
assert.ok(!workflow.includes('gh pr merge') && !workflow.includes('gh pr create'), 'Scheduled data must not create bot-authored PRs requiring human workflow approval');
assert.ok(!workflow.includes('pull-requests: write'), 'Publisher does not need pull-request write permission');
assert.ok(!workflow.includes('--force'), 'Publisher must never force push any branch');
console.log('PASS: README follows isolated artifact branch; scheduled publisher never writes main');
