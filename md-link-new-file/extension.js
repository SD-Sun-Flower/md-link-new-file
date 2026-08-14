// md-link-new-file
// 在 Markdown 中，光标位于 [[名字]] 内时按 F10（或从命令面板运行），
// 会在当前文件所属工作区的根目录创建 "名字.md"。只创建不打开，不打断当前工作。
const vscode = require('vscode');

/** 从一行文本中取出光标所在的 [[...]] 里的链接文本，找不到返回 null */
function extractLinkName(lineText, cursorColumn) {
  const re = /\[\[([^\[\]\r\n]+)\]\]/g;
  let m;
  while ((m = re.exec(lineText)) !== null) {
    const innerStart = m.index + 2;
    const innerEnd = innerStart + m[1].length;
    // 光标位于 [[ 与 ]] 之间（含边界）
    if (cursorColumn >= innerStart && cursorColumn <= innerEnd) {
      let name = m[1].trim();
      // 去掉 Obsidian 风格的锚点与别名：[[名字#标题]]、[[名字|别名]]
      name = name.split('#')[0].split('|')[0].trim();
      // 统一路径分隔符，支持 [[子目录/名字]]
      name = name.replace(/\\/g, '/');
      return name;
    }
  }
  return null;
}

/** 把链接文本安全地拆成路径片段，去掉非法文件名字符 */
function toSegments(name) {
  return name
    .split('/')
    .map((seg) => seg.replace(/[<>:"|?*\u0000-\u001F]/g, '').trim())
    .filter((seg) => seg.length > 0 && seg !== '.' && seg !== '..');
}

/** 当前文档所属的工作区根目录 */
function getRootFolder(document) {
  return (
    vscode.workspace.getWorkspaceFolder(document.uri) ||
    (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders[0]) ||
    null
  );
}

/** 在根目录下创建与链接名对应的 .md 文件（只创建，不打开） */
async function createFile(name, rootFolder) {
  const segments = toSegments(name);
  if (segments.length === 0) {
    vscode.window.setStatusBarMessage(`无效的文件名："${name}"`, 3000);
    return;
  }

  let base = segments[segments.length - 1];
  if (!base.toLowerCase().endsWith('.md')) {
    base = `${base}.md`;
  }

  // 逐层创建子目录（如果链接里带了路径）
  let current = rootFolder.uri;
  for (const seg of segments.slice(0, -1)) {
    current = vscode.Uri.joinPath(current, seg);
    try {
      await vscode.workspace.fs.createDirectory(current);
    } catch {
      // 目录已存在等情况可忽略，后续写文件会给出真正的错误
    }
  }

  const targetUri = vscode.Uri.joinPath(current, base);

  try {
    await vscode.workspace.fs.stat(targetUri); // 已存在，不做任何操作
    vscode.window.setStatusBarMessage(`文件已存在：${base}`, 3000);
  } catch {
    try {
      await vscode.workspace.fs.writeFile(targetUri, new Uint8Array(), {
        create: true,
        overwrite: false,
      });
      vscode.window.setStatusBarMessage(`已在根目录创建：${base}`, 3000);
    } catch (err) {
      vscode.window.showErrorMessage(`创建失败：${err && err.message ? err.message : err}`);
    }
  }
}

function activate(context) {
  const disposable = vscode.commands.registerCommand('mdLinkNewFile.create', async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor || editor.document.languageId !== 'markdown') {
      return;
    }

    const rootFolder = getRootFolder(editor.document);
    if (!rootFolder) {
      vscode.window.showWarningMessage('当前没有打开工作区，无法确定根目录。');
      return;
    }

    // 支持多光标：每个光标各处理一次，按名字去重
    const names = new Set();
    for (const selection of editor.selections) {
      const line = editor.document.lineAt(selection.active.line).text;
      const name = extractLinkName(line, selection.active.character);
      if (name) {
        names.add(name);
      }
    }

    if (names.size === 0) {
      vscode.window.showInformationMessage('光标不在 [[...]] 链接内。');
      return;
    }

    for (const name of names) {
      await createFile(name, rootFolder);
    }
  });

  context.subscriptions.push(disposable);
}

function deactivate() {}

module.exports = { activate, deactivate };
