# LXParentStamp 0.1.0

**Rename copies with their parent folder names.** Preview the results and download one ZIP with a source table. This offline desktop tool leaves the original files in place.

## Start with the HTML file

1. Save `LXParentStamp.html` and double-click it in Windows. Use a current desktop version of Edge or Chrome. No installation, server or account is required.
2. Try **2** on the sample. `Fieldwork/North/May/Coast.svg` becomes `North_May_Coast.svg`. Choose a folder or drop folders onto the window to replace the sample. The browser may call the selection an upload. The app reads local files only.
3. Open **Needs review** and click a row to see the full path and any adjustments. Select **Export ZIP** to download every copy, including files hidden by a filter. Extract into a new, empty folder with a short path.

**English** is the default. Choose **简体中文** to change languages without losing work. The browser may remember this choice for the file location. If storage is blocked, the switch still works until reload. Tab moves between controls. Enter opens details and Escape closes them.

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

## 简体中文 · 按父目录批量命名

1. 保存 `LXParentStamp.html`，在 Windows 上双击，用桌面版 Edge 或 Chrome 打开。无需安装、联网或登录。首次使用默认英文，右上角可选“简体中文”，切换时保留当前工作。浏览器允许时会在本机记住选择。
2. 在示例中选“2”，查看 `Fieldwork/North/May/Coast.svg` 如何变为 `North_May_Coast.svg`。点“选择文件夹”或拖入文件夹替换示例。即使浏览器提示“上传”，本程序也只在本机读取。选 1、2、3 或全部父目录，层级不足时取可用层级。拖入单独文件时可能没有目录前缀。
3. 点“需核对”，打开行查看完整路径与原因。点“导出 ZIP”保存整批副本，筛选隐藏的文件也会导出。请检查下载位置，解压到路径较短的新空文件夹，避免覆盖已有文件。原件不变。“撤销”能恢复预览，无法收回下载。关闭或刷新后需重新选择源文件。

程序按原始相对路径排序，先预留各文件的目标名，再为重名及大小写冲突添加编号。特殊字符和 Windows 保留名会调整。副本名超过 180 个 UTF-8 字节时从中间缩短，保留不超过 64 个 UTF-8 字节的最后一个扩展名。长路径提示仅为预警，实际解压还取决于目标目录与系统。

ZIP 内的 `copies/` 存放副本。两份来源表记录相对路径、副本名、字节数和浏览器提供的导入序号。序号用于区分同名根目录。`sources.csv` 会在可能触发公式的开头字符前加单引号，原始值以 `sources.json` 为准。文件内容和路径可能涉及隐私，分享前请核对。只打开可信来源的文件。

每批最多 3,000 个文件，共 512 MiB，单条相对路径上限为 4,096 个 UTF-16 码元。不保留空目录和文件系统权限。ZIP 采用无压缩存储，内存有限时请分批处理。读取失败后请重新选择目录。若拖放受限，请改用“选择文件夹”。普通使用只需 HTML。源码包包含图标、文档、许可和测试，两个附件的摘要见 `SHA256SUMS.txt`。
