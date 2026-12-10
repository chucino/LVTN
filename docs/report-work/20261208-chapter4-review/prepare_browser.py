from pathlib import Path
import hashlib,json
root=Path.cwd(); work=Path(__file__).parent
source=root/'scripts/qa-coupons.mjs'
s=source.read_text(encoding='utf-8')
s=s.replace("'../.agents/", "'../../../.agents/").replace("'../dist/", "'../../../dist/")
s=s.replace("resolve('.taste-skill/coupons-qa')", "resolve('docs/report-work/20261208-chapter4-review/browser')")
needle='    await page.screenshot({'
capture="""    { const metrics = await page.eval(() => ({clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,innerWidth,screenWidth:screen.width})); writeFileSync(resolve(out, 'metrics-'+String(++metricIndex)+'.json'), JSON.stringify(metrics,null,2)); }
"""
s=s.replace('const results = [];','const results = [];\nlet metricIndex=0;').replace(needle,capture+needle)
(work/'qa-coupons-review.mjs').write_text(s,encoding='utf-8')
(work/'qa-copy-proof.json').write_text(json.dumps({'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'note':'Only import/output paths and read-only metric collection changed; assertions retained.'},indent=2),encoding='utf-8')
