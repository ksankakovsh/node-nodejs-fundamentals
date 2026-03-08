import fs from 'fs/promises';
import path from 'path';

const findFiles = async (dir, root, ext, result = []) => {
  const items = await fs.readdir(dir, { withFileTypes: true });

  for (const item of items) {
    const fullPath = path.join(dir, item.name);

    if (item.isDirectory()) {
      await findFiles(fullPath, root, ext, result);
    } else {
      if (path.extname(item.name) === `.${ext}`) {
        const relativePath = path.relative(root, fullPath).split(path.sep).join('/');
        result.push(relativePath);
      }
    }
  }

  return result;
};

const findByExt = async () => {
  const workspacePath = path.resolve('workspace');

  try {
    await fs.access(workspacePath);
  } catch {
    throw new Error('FS operation failed');
  }

  const args = process.argv;
  const extIndex = args.indexOf('--ext');
  const ext = extIndex !== -1 ? args[extIndex + 1] : 'txt';

  const files = await findFiles(workspacePath, workspacePath, ext);

  files.sort();

  for (const file of files) {
    console.log(file);
  }
};

await findByExt();