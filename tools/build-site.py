"""Build the exact static GitHub Pages payload. No downloads or transpilation."""
from pathlib import Path
import shutil
import sys
root = Path(__file__).resolve().parents[1]
target = Path(sys.argv[1] if len(sys.argv)>1 else root / 'site').resolve()
target.mkdir(parents=True, exist_ok=True)
if any(target.iterdir()):
    raise SystemExit(f'Output directory must be empty: {target}')
for name in ('index.html', 'style.css'):
    shutil.copy2(root / name, target / name)
shutil.copytree(root / 'src', target / 'src')
(target / '.nojekyll').touch()
print(f'Pages payload: {len(list(target.rglob("*.js")))} modules, {target}')
