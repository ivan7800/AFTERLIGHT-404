"""Fetch licensed source recordings once for a Pages build; no runtime third-party calls.
The first successful retrieval records SHA-256, not a pre-verified upstream digest.
"""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlparse
import hashlib, json, os, re, time

root = Path(__file__).resolve().parents[1]
source = (root / "src/radio-catalog.js").read_text(encoding="utf-8")
tracks = json.loads(source.split("export const tracks = ", 1)[1].strip().removesuffix(";"))
target = root / "radio-assets"
target.mkdir(exist_ok=True)
allowed = {"www.silvermansound.com", "www.scottbuckley.com.au", "audionautix.com", "ns1.audionautix.com"}
report = []
for track in tracks:
    slug = track["id"]
    assert re.fullmatch(r"[a-z0-9-]+", slug), slug
    url = track["download"]
    assert urlparse(url).scheme == "https" and urlparse(url).hostname in allowed
    assert track["license"] == "CC BY 4.0"
    dest = target / (slug + ".mp3")
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; Afterlight404/1.0; licensed music build)", "Accept": "audio/mpeg,application/octet-stream;q=0.9,*/*;q=0.1"}), timeout=30) as response:
                assert urlparse(response.geturl()).scheme == "https"
                data = response.read(25_000_001)
            assert 20_000 <= len(data) <= 25_000_000, "invalid asset size"
            assert data[:3] == b"ID3" or (data[0] == 255 and data[1] & 224 == 224), "not MP3"
            dest.write_bytes(data)
            break
        except Exception as exc:
            if attempt == 2:
                raise RuntimeError(f"Unable to obtain licensed MP3 {slug}: {exc}") from exc
            time.sleep(2 * (attempt + 1))
    report.append({"id":slug,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest(),
                   "title":track["title"],"artist":track["artist"],"year":track["year"],
                   "source":track["source"],"license":track["license"],"licenseUrl":"https://creativecommons.org/licenses/by/4.0/"})
    print(f"Licensed recording {slug}: {len(data)} bytes", flush=True)
(target / "manifest.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
print(f"Radio assets: {len(report)} recordings", flush=True)
