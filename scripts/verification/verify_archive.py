#!/usr/bin/env python3
"""Offline input-archive digest check, not verification of an extracted or running candidate."""
import argparse
import hashlib
import re
from pathlib import Path


def archive_digest(path):
    h = hashlib.sha256()
    with Path(path).open('rb') as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', help='Input archive to hash; never contains credentials')
    parser.add_argument('--expected', required=True, help='Independently obtained SHA-256')
    args = parser.parse_args()
    if not re.fullmatch('[a-f0-9]{64}', args.expected):
        parser.error('expected digest must be 64 lowercase hexadecimal characters')
    try:
        actual = archive_digest(args.archive)
    except OSError as error:
        parser.exit(2, 'STOP: cannot read archive: ' + str(error) + '\n')
    print('SHA256 |', actual)
    if actual != args.expected:
        parser.exit(1, 'FAIL | archive digest mismatch; stop and investigate\n')
    print('PASS | archive bytes match supplied expected digest; source tree and live deployment not verified')


if __name__ == '__main__':
    main()
