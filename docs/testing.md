# Verifying LXParentStamp 0.1.0

The offline application runs directly from the HTML file. The checks below are optional developer tools and use only generated inputs. They do not need a web server or a GitHub workflow.

## Reproduce

Use a recent Node.js with the File and Blob APIs, Python 3.10 or later, and a Node environment that resolves Playwright. For the browser tests install both Microsoft Edge and Google Chrome desktop channels. Run these commands at the project root.

```text
node tests/core.cjs
node tests/browser.cjs
node tests/desktop.cjs
```

The browser scripts create separate temporary folders and print their locations on the first line. Point the Python reader at the folder printed by **browser.cjs**.

```text
python tests/check_zip.py "<browser test folder>"
```

All three Node scripts accept the path to a standalone HTML as their first argument. The two browser scripts accept an existing output directory as the second argument. They leave only synthetic fixtures, downloads, screenshots and accessibility snapshots in their new subfolders.

## Evidence and coverage

The 0.1.0 candidate was exercised on Windows 11 23H2, using Node 24, Playwright 1.62.1, Microsoft Edge 159 and Google Chrome 158 in headless mode. Both browser channels ran with network access disabled.

| Check | Expected result |
| --- | --- |
| Core mapping | 11 cases pass, covering ancestor order, shallow paths, Unicode, devices, limits, numbered names, directory APIs, repeated roots, ZIP structure and failed reads |
| First use | English sample even in a Chinese browser context. Invalid and blocked preferences default to English. Explicit preference survives reopening when allowed |
| Preview | Keyboard details and Escape, filters, paging, depth, separator, undo and clear. Language changes keep the batch and filter |
| Downloads | Sample plus two real fixture runs per browser. ZIP CRC checks pass. Each 35-file run keeps all 30 namesakes, a case variant, an existing suffix, a formula-like name, an empty file and a long path |
| Provenance | Python reads each ZIP independently and checks copy bytes, file names, CSV and JSON against the generated source tree. Source bytes and modification times are unchanged |
| Drops and failure | Browser drag events carry 127 real files across two roots, including 126 in one directory. Cancel and injected read failure produce no download. Retry succeeds |
| Desktop fit | Sample table and footer fit at 1024×768, 1200×850, 1280×800, 1366×768, 1440×920 and 1920×1080. Also check narrower desktop windows and 125% CSS zoom |

For a manual smoke test, open the saved HTML while offline. Export the sample, inspect the two numbered duplicates and one case collision, then select two parent levels. All three collisions should disappear. Switch language, clear and undo. Reopen the file to verify the language preference.

These checks use local file URLs and browser automation. They do not test macOS, mobile devices, browser-specific save prompts, screen reader output, OS scaling or resource limits on every machine. The size cap is tested by metadata. Large exports may still exceed available memory.

## 中文复验说明

日常使用只需打开 HTML。开发测试按上方命令运行。将浏览器测试第一行输出的文件夹路径交给 Python 脚本，核对 ZIP 完整性和副本字节。手工走查时，先导出示例，再选两级父目录，示例的三处冲突应全部消失。切换语言后清空并撤销，再重开检查语言记忆。验证环境为 Windows 桌面版 Edge 和 Chrome，未进行 macOS 真机或读屏器实测。
