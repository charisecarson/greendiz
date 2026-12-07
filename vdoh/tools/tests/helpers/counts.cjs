const fs = require('fs'), vm = require('vm'), path = require('path');
const source = require('./data-source.cjs')() + '\n;this.n=PRACTICES.length;this.short=Object.keys(SHORT).length;this.tests=TEST_ORDER.length;this.checkups=CHECKUPS.length;this.anxiety=TESTS.anxiety;';
const run = drafts => { const ctx = { SHOW_DRAFTS: drafts }; vm.createContext(ctx); vm.runInContext(source, ctx); return ctx; };
const live = run(false), all = run(true);
module.exports = { published: live.n, withDrafts: all.n, short: live.short, tests: live.tests, checkups: live.checkups, anxiety: { slug: live.anxiety.slug, title: live.anxiety.title } };
