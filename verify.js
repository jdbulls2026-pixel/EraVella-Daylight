// Run inside the Sprite after the service starts. No tokens needed.
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const snapshot = require('./server')

async function verify(repo, discover, read = fetch) {
  assert(repo, 'Pass the expected public owner/repository')
  const connector = discover()
  assert.equal(connector.match, 'connected', 'GitHub connector unavailable')
  const current = await snapshot(repo, connector.connector.gateway_base_url, read)
  assert(current.tasks.length, 'No open issues to verify')
  const response = await read('http://127.0.0.1:8080/issues.json', {
    redirect:'error', signal:AbortSignal.timeout(5000)
  })
  assert(response.ok, 'Daylight endpoint unavailable')
  const served = await response.json()
  assert(served, 'Service is in offline mode')
  assert.equal(served.repo, repo)
  assert.deepEqual(served.tasks, current.tasks, 'Issue snapshot changed or mismatched')
  assert.deepEqual(served.order, current.order, 'Plan mismatch')
  return {repo, issues:current.tasks.length, scheduled:current.order.length, checkedAt:current.at}
}
module.exports = verify
if(require.main===module) {
  verify(process.argv[2], ()=>JSON.parse(execFileSync('sprite-env',
    ['connectors','find',process.env.DAYLIGHT_CONNECTOR || 'github'], {encoding:'utf8',timeout:10000})))
    .then(console.log).catch(error=>{console.error(error.message);process.exitCode=1})
}
