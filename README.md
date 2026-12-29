# LXParentStamp

**0.1.1**  In the offline page, press **Alt + /** to find a button or field. Enter moves focus without activating it. Esc returns to your work. Keyboard focus is easier to see and the page respects reduced motion.


**Rename copies with their parent folder names.** Preview the results and download one ZIP with a source table. This offline desktop tool leaves the original files in place.

[**Download LXParentStamp.html**](https://github.com/xytlx/LXParentStamp/releases/latest/download/LXParentStamp.html) · [All downloads](https://github.com/xytlx/LXParentStamp/releases/latest) · [Chinese guide](README.zh-CN.md)

![English workspace with the built-in example](docs/preview.png)

## Start with the HTML file

1. Save `LXParentStamp.html` and double-click it in Windows. Use a current desktop version of Edge or Chrome. No installation, server or account is required.
2. Try **2** on the sample. `Fieldwork/North/May/Coast.svg` becomes `North_May_Coast.svg`. Choose a folder or drop folders onto the window to replace the sample. The browser may call the selection an upload. The app reads local files only.
3. Open **Needs review** and click a row to see the full path and any adjustments. Select **Export ZIP** to download every copy, including files hidden by a filter. Extract into a new, empty folder with a short path.

**English** is the default. Choose **Simplified Chinese** to change languages without losing work. The browser may remember this choice for the file location. If storage is blocked, the switch still works until reload. Tab moves between controls. Enter opens details and Escape closes them.

## What happens to the files

- Use 1, 2, 3 or all available ancestors, starting with the nearest. Prefix order runs from outer to inner. The selected folder is the highest available level. Individual files without a directory have no prefix.
- Names are allocated in relative path order. If two outputs collide after case and Unicode normalization, the later one gets a number before its extension. Pre-existing names such as `May_A (2).md` are reserved first. Problem characters and Windows device names are adjusted. Names over 180 UTF-8 bytes are shortened in the middle. The last extension is retained if at most 64 UTF-8 bytes.
- **Undo** restores earlier previews, including a cleared batch. It cannot retract a download. Closing or reloading discards file selections. If access changes, choose the folder again. No partial ZIP is offered after a failed read.
- The ZIP contains unchanged file bytes in `copies/`. The app generates a timestamped, randomized archive name. Check the browser's destination before saving and avoid overwriting files when extracting.
- `sources.csv` and `sources.json` list relative path, copy name, byte length and input number. The input number distinguishes matching paths across dropped roots in browser order. No absolute paths are requested. CSV headers follow the language when export begins. Risky leading spreadsheet symbols are quoted with an apostrophe. Use JSON for exact strings.
- **Review before sharing.** File contents and relative names can be private. The app neither sanitizes file contents nor verifies the safety of imported files. Open only trusted files.

## Limits and downloads

One batch can contain up to 3,000 files, 512 MiB total and 4,096 UTF-16 units per source path. Empty folders and filesystem permissions are omitted. Data is assembled in memory as an uncompressed ZIP. Use smaller batches on low-memory devices. A warning for long source paths is an estimate. Extraction also depends on the destination and system. If the browser restricts folder drops, use **Choose folder**. Only English and Simplified Chinese are provided.

`LXParentStamp-Source.zip` contains the project, icon, license and tests for developers. Use `SHA256SUMS.txt` to compare SHA-256 hashes for either download. See [Test instructions](docs/testing.md), [Rights](RIGHTS.md) and the [MIT license](LICENSE).

---
