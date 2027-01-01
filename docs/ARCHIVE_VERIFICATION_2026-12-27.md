# Offline archive verification

The supplied input ZIP hash for this delivery is `9d29ca640bc2916d84e1915c14d53aedd0db2643f73e712d9d73efd26fe5d7d2`. Check a separately retained copy with:

```sh
python3 scripts/verification/verify_archive.py /path/to/input.zip --expected 9d29ca640bc2916d84e1915c14d53aedd0db2643f73e712d9d73efd26fe5d7d2
```

A match checks bytes only. A digest calculated from the same file is not independent provenance. The extracted/modified output, live commit, running deployment and backend are not verified. `synthetic_http.py` checks a configured input-hash string but still does not hash the ZIP itself. Do not run live probes without the approvals and separate checks in the verification guides. Matrix results remain NOT TESTED.
