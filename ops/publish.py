#!/usr/bin/python3 -I
"""Forced SSH command on hermes. Accept one complete HTML page on stdin."""
import hashlib
import os
from pathlib import Path
import re
import sys
import tempfile


ROOT = Path('/srv/games/magtiles')
MAX_BYTES = 8 * 1024 * 1024


def publish():
    request = re.fullmatch(r'publish ([0-9a-f]{64})', os.environ.get('SSH_ORIGINAL_COMMAND', ''))
    if not request:
        sys.exit('Expected publish and a SHA-256 digest')
    html = sys.stdin.buffer.read(MAX_BYTES + 1)
    if len(html) > MAX_BYTES or hashlib.sha256(html).hexdigest() != request[1]:
        sys.exit('Invalid size or SHA-256 mismatch')
    if not html.startswith(b'<!doctype html>') or not html.rstrip().endswith(b'</html>'):
        sys.exit('Incomplete HTML page')

    # Keep partial uploads outside the document root, on the same filesystem.
    with tempfile.TemporaryDirectory(dir=ROOT) as stage:
        page = Path(stage) / 'index.html'
        page.write_bytes(html)
        page.chmod(0o644)
        page.replace(ROOT / 'public' / 'index.html')


if __name__ == '__main__':
    publish()
