// Xera os PDF de descargas/ a partir das fichas HTML de tarefas/.
// Uso: SOLUTIONS_FILE=/ruta/privada/solucions.js PDF_PASSWORD=... node tools/build-pdfs.js
// Sen SOLUTIONS_FILE só se xeran as versións do alumnado e as chuletas.
// Os PDF de solucións cífranse con AES-256 (python3 + pypdf).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const tasks = ['formulacion', 'xenetica', 'trigonometria'];
const solutions = process.env.SOLUTIONS_FILE ? require(path.resolve(process.env.SOLUTIONS_FILE)) : null;
const password = process.env.PDF_PASSWORD;
if (solutions && !password) throw new Error('Falta PDF_PASSWORD');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  await ctx.route('http://local.test/**', r => {
    const f = path.join(root, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: types[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  async function pdf(page, lang, out, sol) {
    const p = await ctx.newPage();
    if (sol) await p.addInitScript(s => { window.__SOLUTIONS__ = s; }, sol);
    await p.goto(`http://local.test/tarefas/${page}.html${lang === 'es' ? '?lang=es' : ''}`);
    await p.waitForLoadState('networkidle');
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
    // aviso se a última páxina queda só co pé
    const last = execFileSync('python3', ['-I', '-c', 'import sys\nfrom pypdf import PdfReader\nprint(PdfReader(sys.argv[1]).pages[-1].extract_text())', out]).toString();
    if (last.trim().split('\n').length < 3) console.warn('⚠ última páxina case baleira:', path.relative(root, out));
    await p.close();
    console.log('✓', path.relative(root, out));
  }
  for (const lang of ['gl', 'es']) {
    await pdf('formulacion-chuleta', lang, path.join(root, `descargas/formulacion-chuleta-${lang}.pdf`));
    await pdf('trigonometria-chuleta', lang, path.join(root, `descargas/trigonometria-chuleta-${lang}.pdf`));
    await pdf('marea', lang, path.join(root, `descargas/marea-tarefa-${lang}.pdf`));
    for (const t of tasks) {
      await pdf(t, lang, path.join(root, `descargas/${t}-tarefa-${lang}.pdf`));
      if (solutions) {
        const tmp = path.join(require('os').tmpdir(), `${t}-${lang}-sol.pdf`);
        await pdf(t, lang, tmp, { [lang]: solutions[t][lang] });
        const out = path.join(root, `descargas/${t}-solucions-${lang}.pdf`);
        execFileSync('python3', ['-I', '-c', `import sys\nfrom pypdf import PdfReader, PdfWriter\nr=PdfReader(sys.argv[1]);w=PdfWriter(clone_from=r)\nw.add_metadata({'/Title':sys.argv[4],'/Author':'WAIRUA'})\nw.encrypt(user_password=sys.argv[3],owner_password=sys.argv[3]+'-owner',algorithm='AES-256')\nw.write(sys.argv[2])`, tmp, out, password, `Solucións ${t}`]);
        fs.unlinkSync(tmp);
        console.log('🔒', path.relative(root, out));
      }
    }
  }
  await browser.close();
})();
