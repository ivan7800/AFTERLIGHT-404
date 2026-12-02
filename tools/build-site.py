"""Build the static Pages payload from local inputs; no downloads or transpilation."""
from pathlib import Path
import shutil
import sys
root = Path(__file__).resolve().parents[1]
target = Path(sys.argv[1] if len(sys.argv)>1 else root / 'site').resolve()
target.mkdir(parents=True, exist_ok=True)
if any(target.iterdir()):
    raise SystemExit(f'Output directory must be empty: {target}')
for name in ('index.html', 'style.css', 'MUSIC-CREDITS.md'):
    shutil.copy2(root / name, target / name)
shutil.copytree(root / 'src', target / 'src')
media = root / 'radio-assets'
if media.is_dir():
    import json, hashlib
    catalog = json.loads((root / 'src/radio-catalog.js').read_text(encoding='utf-8').split('export const tracks = ', 1)[1].strip().removesuffix(';'))
    manifest = json.loads((media / 'manifest.json').read_text(encoding='utf-8'))
    assert {t['id'] for t in catalog} == {t['id'] for t in manifest}, 'Radio catalog/manifest mismatch'
    for entry in manifest:
        data = (media / (entry['id'] + '.mp3')).read_bytes()
        assert len(data) == entry['bytes'] and hashlib.sha256(data).hexdigest() == entry['sha256'], 'Radio asset digest mismatch'
    shutil.copytree(media, target / 'src' / 'radio-assets')
(target / '.nojekyll').touch()
print(f'Pages payload: {len(list(target.rglob("*.js")))} modules, {target}')
