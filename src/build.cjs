const fs = require('node:fs')
process.chdir(__dirname)
const read = file => fs.readFileSync(file, 'utf8')
const encode = file => fs.readFileSync(file).toString('base64')

const template = read('game.html')
  .replace('BLACK_OPS_LICENSE', () => read('../assets/OFL.txt'))
  .replace('BLACK_OPS_FONT', encode('../assets/BlackOpsOne.ttf'))
  .replace('SPRITES', 'data:image/png;base64,' + encode('sprites.png'))
const game = read('play.js')
  .replace('// COLLECTION_SOURCE', () => read('collection.js'))
  .replace('// WALK_SOURCE', () => read('walk.js'))
  .replace('ENDING_PAGES', () => JSON.stringify([1,2,3,4].map(i =>
    'data:image/webp;base64,' + encode('../assets/ending-0' + i + '.webp'))))
  .replace('// AMBIENCE_SOURCE', () => read('ambience.js'))
  .replace('// MUSIC_SOURCE', () => read('music.js').replace('RUST_BELT_AUDIO', encode('Music/Rust-Belt.mp3')))
  .replace('GRIP_DATA', read('grips.json'))
fs.writeFileSync('../play.html', template + game)

process.chdir('..')
process.argv[2] ||= 'https://jayjonesvip.github.io/side-effects/'
require('./build-site.cjs')
