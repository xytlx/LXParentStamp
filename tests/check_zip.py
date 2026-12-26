"""Verify downloads against browser.cjs fixtures with an independent ZIP reader."""
import csv
import io
import json
from pathlib import Path
import sys
from zipfile import ZipFile

base = Path(sys.argv[1])
expected = {p.relative_to(base).as_posix(): p.read_bytes()
            for p in (base / "Survey").rglob("*") if p.is_file()}
assert len(expected) == 35
for channel in ["msedge", "chrome"]:
    for mode in ["sample", "real", "two"]:
        with ZipFile(base / f"{channel}-{mode}.zip") as z:
            assert z.testzip() is None
            rows = json.loads(z.read("sources.json"))
            table = list(csv.reader(io.StringIO(z.read("sources.csv").decode("utf-8-sig"))))
            assert len(rows) == len(table) - 1 == len(z.namelist()) - 2
            assert len(set(n.casefold() for n in z.namelist())) == len(rows) + 2
            assert table[0][0] == ("原始路径" if mode == "two" else "Original path")
            for row, line in zip(rows, table[1:]):
                name = row["output"]
                assert "/" not in name and "\\" not in name and len(name.encode()) <= 180
                data = z.read("copies/" + name)
                assert len(data) == row["bytes"]
                assert row["rootIndex"] == 1 and line[3] == "1"
                assert not line[1].startswith(("=", "+", "-", "@"))
                if mode != "sample":
                    assert data == expected[row["path"]]
            if mode != "sample":
                assert {r["path"] for r in rows} == set(expected)
                assert len(rows) == 35
            if mode == "two":
                assert z.read("copies/29-May-A.md") == bytes([29, 0, 255, 9, 10])
            if mode == "real":
                assert z.read("copies/may_a (32).MD") == b"case"
                assert z.read("copies/May_A (2).md") == b"preexisting"
            print(channel, mode, len(rows), "PASS")
