#!/usr/bin/env python3
"""Validated, verified, atomic data-only publication to the Espash host.

FTPS (explicit TLS; stdlib) and SFTP (pinned host key; paramiko) are supported.
Each update uses: upload to a unique temporary file, read-back SHA-256 check,
then server-side rename. NEVER deletes the previous snapshot on failure.
"""
from __future__ import annotations
import ftplib
import hashlib
import io
import json
import os
from pathlib import Path
import re
import ssl
import sys
from urllib.parse import urlparse, unquote
from uuid import uuid4

ALLOWED = frozenset({
    'upcoming.json', 'upcoming_global.json', 'upcoming_live.json',
    'upcoming_landings.json', 'upcoming_global_landings.json',
    'sites.json', 'site_history_state.json',
})

def check_file(name):
    path = Path(name)
    if path.parent.as_posix() != 'data' or path.name not in ALLOWED or not path.is_file():
        raise ValueError('Only approved files under data/ may be published: ' + str(name))
    content = path.read_bytes()
    if not content or len(content) > 12 * 1024 * 1024:
        raise ValueError('Unexpected snapshot size: ' + str(name))
    doc = json.loads(content)
    if not isinstance(doc, (dict, list)):
        raise ValueError('Unexpected JSON root for ' + str(name))
    if path.name in ('upcoming_global.json', 'upcoming_live.json'):
        if not isinstance(doc, dict) or doc.get('count') != len(doc.get('launches', [])) or doc.get('coverage_status') != 'complete_from_source_at_fetch_time':
            raise ValueError('Unsafe/incomplete launch feed: ' + str(name))
    return path.name, content

def connection_settings(env):
    url = (env.get('RASPEHR_SYNC_URL') or '').strip()
    user = (env.get('RASPEHR_SYNC_USER') or '').strip()
    password = (env.get('RASPEHR_SYNC_PASSWORD') or '').strip()
    if not any((url, user, password)):
        if (env.get('RASPEHR_REQUIRE_SYNC') or '').lower() in ('1','true','yes'):
            raise ValueError('Host sync REQUIRED but missing GitHub secrets')
        return None
    if not all((url, user, password)):
        raise ValueError('Host sync secrets are incomplete')
    parsed = urlparse(url)
    if parsed.scheme not in ('ftps', 'sftp') or not parsed.hostname or parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ValueError('RASPEHR_SYNC_URL must be an sftp:// or ftps:// directory URL without credentials')
    path = unquote(parsed.path or '')
    if not path.startswith('/') or not path.endswith('/') or '/../' in path or '/./' in path:
        raise ValueError('RASPEHR_SYNC_URL must include a safe absolute remote data/ directory')
    if not path.rstrip('/').endswith('/data'):
        raise ValueError('Sync target must be the application data/ directory (not webroot)')
    return parsed, path, user, password

def publish_ftps(settings, files):
    parsed, path, user, password = settings
    context = ssl.create_default_context()
    ftp = ftplib.FTP_TLS(context=context, timeout=35)
    try:
        ftp.connect(parsed.hostname, parsed.port or 21)
        ftp.login(user, password)
        ftp.prot_p()
        ftp.cwd(path)
        for name, content in files:
            temp = '.' + name + '.part.' + uuid4().hex
            try:
                ftp.storbinary('STOR ' + temp, io.BytesIO(content), blocksize=128 * 1024)
                buf = io.BytesIO()
                ftp.retrbinary('RETR ' + temp, buf.write, blocksize=128 * 1024)
                if hashlib.sha256(buf.getvalue()).digest() != hashlib.sha256(content).digest():
                    raise IOError('Remote checksum mismatch before publish: ' + name)
                ftp.rename(temp, name)  # server-side switch; if unsupported, preserve old data
                print('Verified and published via FTPS:', name)
            except Exception:
                try: ftp.delete(temp)
                except Exception: pass
                raise
    finally:
        try: ftp.quit()
        except Exception: ftp.close()

def publish_sftp(settings, files, env):
    parsed, path, user, password = settings
    known_hosts = (env.get('RASPEHR_SFTP_KNOWN_HOSTS') or '').strip()
    if not known_hosts:
        raise ValueError('SFTP needs pinned RASPEHR_SFTP_KNOWN_HOSTS secret (never auto-accept unknown SSH keys)')
    try:
        import paramiko
    except ImportError as exc:
        raise RuntimeError('SFTP requires paramiko. Install with: pip install "paramiko>=3.4,<5"') from exc
    import tempfile
    client = paramiko.SSHClient()
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8') as tmp:
        tmp.write(known_hosts + '\n')
        tmp.flush()
        client.load_host_keys(tmp.name)
        client.set_missing_host_key_policy(paramiko.RejectPolicy())
        client.connect(parsed.hostname, port=parsed.port or 22, username=user, password=password,
                       timeout=30, auth_timeout=30, banner_timeout=30, look_for_keys=False, allow_agent=False)
    try:
        with client.open_sftp() as sftp:
            for name, content in files:
                target = path + name
                temp = path + '.' + name + '.part.' + uuid4().hex
                try:
                    with sftp.file(temp, 'wb') as fd:
                        fd.write(content)
                        fd.flush()
                    with sftp.file(temp, 'rb') as fd:
                        remote = fd.read()
                    if hashlib.sha256(remote).digest() != hashlib.sha256(content).digest():
                        raise IOError('Remote checksum mismatch before publish: ' + name)
                    # OpenSSH posix-rename is atomic and can replace existing files.
                    # Fail safely if host doesn't support it; don't unlink live file.
                    sftp.posix_rename(temp, target)
                    print('Verified and published via SFTP:', name)
                except Exception:
                    try: sftp.remove(temp)
                    except Exception: pass
                    raise
    finally:
        client.close()

def main(argv=None, env=None):
    argv = argv if argv is not None else sys.argv[1:]
    env = os.environ if env is None else env
    if not argv:
        raise ValueError('At least one data/*.json file is required')
    files = [check_file(name) for name in argv]
    settings = connection_settings(env)
    if settings is None:
        print('WARNING: live host sync NOT configured; changes remain in GitHub only.')
        return 0
    if settings[0].scheme == 'ftps':
        publish_ftps(settings, files)
    else:
        publish_sftp(settings, files, env)
    return 0

if __name__ == '__main__':
    try:
        sys.exit(main())
    except Exception as exc:
        print('RASPEHR publication failed; previous snapshots preserved:', exc, file=sys.stderr)
        sys.exit(2)
