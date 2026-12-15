// Выполняется ВНУТРИ Figma (через figma-console: figma_execute, code = содержимое этого файла).
// Только читает документ и POST-ит очищенное дерево на localhost:9232, где его ждёт
// `npm run figma:snapshot`. Ничего в Figma не меняет.
const PAGE_NAME = 'v2';
const PORT = 9232; // в списке allowedDomains плагина figma-console (9224–9232)

const page = figma.root.children.find((p) => p.name === PAGE_NAME);
if (!page) throw new Error('Страница ' + PAGE_NAME + ' не найдена');
await page.loadAsync();

const varCache = new Map();
async function varName(alias) {
  if (!alias || !alias.id) return undefined;
  if (!varCache.has(alias.id)) {
    const v = await figma.variables.getVariableByIdAsync(alias.id);
    varCache.set(alias.id, v ? v.name : '?' + alias.id);
  }
  return varCache.get(alias.id);
}
const styleCache = new Map();
async function styleName(id) {
  if (!id || id === figma.mixed) return undefined;
  if (!styleCache.has(id)) {
    const s = await figma.getStyleByIdAsync(id);
    styleCache.set(id, s ? s.name : undefined);
  }
  return styleCache.get(id);
}
const one = (a) => (a.length === 0 ? undefined : a.length === 1 ? a[0] : a);
const r2 = (n) => Math.round(n * 100) / 100;

async function clean(n) {
  const o = { type: n.type, name: n.name };
  if (n.visible === false) o.hidden = true;
  if (n.type === 'TEXT') {
    o.text = n.characters;
    const s = await styleName(n.textStyleId);
    if (s) o.textStyle = s;
  }
  if (n.type === 'INSTANCE') {
    const mc = await n.getMainComponentAsync();
    if (mc) o.component = mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent.name + ' / ' + mc.name : mc.name;
    const props = {};
    for (const k of Object.keys(n.componentProperties || {}).sort()) props[k.replace(/#.*$/, '')] = n.componentProperties[k].value;
    if (Object.keys(props).length) o.properties = props;
  }
  if ('layoutMode' in n && n.layoutMode !== 'NONE') {
    o.layout = n.layoutMode === 'HORIZONTAL' ? 'row' : 'column';
    if (n.itemSpacing) o.gap = r2(n.itemSpacing);
  }
  if ('fillStyleId' in n) { const s = await styleName(n.fillStyleId); if (s) o.fillStyle = s; }
  if ('boundVariables' in n && n.boundVariables) {
    const vars = {};
    for (const [f, val] of Object.entries(n.boundVariables)) {
      if (f === 'fills' || f === 'strokes') continue;
      const names = [];
      for (const a of Array.isArray(val) ? val : [val]) { const nm = await varName(a); if (nm) names.push(nm); }
      if (names.length) vars[f] = one(names);
    }
    if (Object.keys(vars).length) o.variables = vars;
  }
  for (const [key, out] of [['fills', 'fill'], ['strokes', 'stroke']]) {
    const list = n[key];
    if (!list || list === figma.mixed) continue;
    const names = [];
    for (const p of list) { const nm = await varName(p.boundVariables && p.boundVariables.color); if (nm) names.push(nm); }
    if (names.length) o[out] = one(names);
  }
  if ('children' in n && n.children.length) o.children = await Promise.all(n.children.map(clean));
  return o;
}

const snapshot = { file: figma.fileKey || '85ioj3vHk3HnwBAZbcApIa', page: PAGE_NAME, children: await Promise.all(page.children.map(clean)) };
const res = await fetch('http://localhost:' + PORT + '/snapshot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(snapshot) });
return { posted: res.status, nodes: JSON.stringify(snapshot).length };
