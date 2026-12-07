const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '../../../site');
module.exports = () => fs.readFileSync(path.join(root, 'js/exercises.js'), 'utf8') + '\n' + fs.readFileSync(path.join(root, 'js/exercise-engine.js'), 'utf8') + '\n' + fs.readFileSync(path.join(root, 'js/data.js'), 'utf8') + '\n' + fs.readFileSync(path.join(root, 'js/start-screen.js'), 'utf8');
