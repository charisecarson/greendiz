const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const readJSON = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const loadArticles = () => fs.readdirSync(path.join(root, 'content/stati')).filter(f => f.endsWith('.json')).map(f => readJSON(`content/stati/${f}`)).sort((a, b) => a.order - b.order);
const loadAuthor = () => readJSON('content/avtor.json');
const loadLists = () => readJSON('content/lists.json');
const loadTestsAbout = () => readJSON('content/tests.json');
module.exports = { loadArticles, loadAuthor, loadLists, loadTestsAbout };
