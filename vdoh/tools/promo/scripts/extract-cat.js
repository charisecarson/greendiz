const { open, wait } = require('./rec'); const fs = require('fs');
(async () => {
  const { browser, page } = await open({});
  await wait(2500);
  const r = await page.evaluate(() => {
    const g = document.querySelector('.bp-cat'); const svg = g.closest('svg');
    const props = ['fill', 'stroke', 'stroke-width', 'opacity', 'stroke-linecap', 'stroke-linejoin', 'display', 'transform', 'visibility'];
    const clone = svg.cloneNode(true);
    const src = [svg, ...svg.querySelectorAll('*')], dst = [clone, ...clone.querySelectorAll('*')];
    src.forEach((s, i) => { const cs = getComputedStyle(s); props.forEach(p => { const v = cs.getPropertyValue(p); if (v && !(p === 'transform' && v === 'none')) dst[i].style.setProperty(p, v); }); dst[i].removeAttribute('class'); });
    return { vb: svg.getAttribute('viewBox'), html: clone.outerHTML, cls: svg.getAttribute('class'), parentCls: svg.parentElement.className };
  });
  fs.writeFileSync('../work/widget-cat.svg.html', r.html); console.log(r.vb, r.cls, r.parentCls, r.html.length);
  await browser.close();
})();
