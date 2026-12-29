const fs = require('node:fs')
const path = require('node:path')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8')
const write = (name, data) => fs.writeFileSync(path.join(__dirname, name), data)
const live = read('template.html').replace('/*PLANNER*/', () => read('planner.js'))
write('index.html', live)

// The public demo uses one fixed public issue. No API requests or Fly credentials.
const sample = {
  archived: true,
  at: '2026-12-29T13:42:06.251Z',
  repo: 'superfly/sprites-docs',
  tasks: [{id:'gh226', title:'Lifecycle page: state the warm-to-cold timing', tags:'', number:226}]
}
const demo = live
  .replace('feed=null', () => 'feed=' + JSON.stringify(sample).replaceAll('<', '\\u003c'))
  .replace(/^if\(!feed && location\.protocol.*$/m, '')
  .replace('<title>', `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'"><title>`)
if (!demo.includes('"archived":true') || demo.includes('fetch(')) throw Error('Static build requires offline data')
fs.mkdirSync(path.join(__dirname,'docs'), {recursive:true})
write('docs/index.html', demo)
write('docs/.nojekyll', '')
