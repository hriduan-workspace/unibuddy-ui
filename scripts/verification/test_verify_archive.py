"""Offline tests for archive hashing, no Supabase or network."""
import hashlib
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name('verify_archive.py')


class ArchiveHashTests(unittest.TestCase):
    def invoke(self, path, expected):
        return subprocess.run([sys.executable, str(SCRIPT), str(path), '--expected', expected], capture_output=True, text=True)

    def test_matching_digest(self):
        with tempfile.TemporaryDirectory() as directory:
            archive = Path(directory) / 'fixture.zip'
            archive.write_bytes(b'synthetic fixture only')
            result = self.invoke(archive, hashlib.sha256(archive.read_bytes()).hexdigest())
            self.assertEqual(result.returncode, 0)
            self.assertIn('source tree and live deployment not verified', result.stdout)

    def test_mismatch_fails(self):
        with tempfile.TemporaryDirectory() as directory:
            archive = Path(directory) / 'fixture.zip'
            archive.write_bytes(b'not the expected bytes')
            self.assertEqual(self.invoke(archive, '0' * 64).returncode, 1)

    def test_invalid_digest_and_missing_archive_fail(self):
        self.assertEqual(self.invoke('/missing', 'invalid').returncode, 2)
        self.assertEqual(self.invoke('/missing', '0' * 64).returncode, 2)

if __name__ == '__main__':
    unittest.main()
