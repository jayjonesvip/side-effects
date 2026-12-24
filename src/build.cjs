const fs = require('node:fs')
process.chdir(__dirname)
const read = file => fs.readFileSync(file, 'utf8')
const offline = process.argv[2] === '--offline'
function asset(path, mime) {
  if (!offline) return path
  return 'data:' + mime + ';base64,' + fs.readFileSync('../' + path).toString('base64')
}

const template = read('game.html')
  .replace('// STREET_SOURCE', () => read('street.js'))
  .replace('// LAB_SOURCE', () => read('lab.js'))
  .replace('BLACK_OPS_LICENSE', () => read('../assets/OFL.txt'))
  .replace('BLACK_OPS_FONT', asset('assets/BlackOpsOne.ttf', 'font/ttf'))
const game = read('play.js')
  .replace('REWARD_TIERS', () => read('reward-tiers.json').trim())
  .replace('// COLLECTION_SOURCE', () => read('collection.js'))
  .replace('// PAIR_SOURCE', () => read('pairs.js'))
  .replace('// GUARD_SOURCE', () => read('guards.js'))
  .replace(/GUARD_AUDIO_(block|open|scuff)/g, (_, cue) => fs.readFileSync('guard-' + cue + '.wav').toString('base64'))
  .replace('// SWARM_SOURCE', () => read('swarm.js'))
  .replace('// ROUTE_SOURCE', () => read('route.js'))
  .replace('// WALK_SOURCE', () => read('walk.js'))
  .replace('ENDING_PAGES', () => JSON.stringify([1,2,3,4].map(i =>
    asset('assets/ending-0' + i + '.webp', 'image/webp'))))
  .replace('// AMBIENCE_SOURCE', () => read('ambience.js'))
  .replace('// MUSIC_SOURCE', () => read('music.js').replace('RUST_BELT_AUDIO', asset('src/Music/Rust-Belt.mp3', 'audio/mpeg')))
  .replace('// OFFICE_SOURCE', () => read('office.js'))
fs.writeFileSync(offline ? '../play-offline.html' : '../play.html', template + game)
if (offline) return

process.chdir('..')
process.argv[2] ||= 'https://jayjonesvip.github.io/side-effects/'
require('./build-site.cjs')
