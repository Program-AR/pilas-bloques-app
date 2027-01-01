const fs = require('fs');
const path = require('path');

const source = path.resolve(__dirname, '../node_modules/blockly/media');
const target = path.resolve(__dirname, '../public/blockly-media');

console.log('Copying Blockly media to public/blockly-media');

fs.rmSync(target, { recursive: true, force: true });
fs.cpSync(source, target, { recursive: true });
