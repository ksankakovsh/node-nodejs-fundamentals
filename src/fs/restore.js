import fs from 'fs/promises';
import path from 'path';

const restore = async () => {
  const snapshotPath = path.resolve('snapshot.json');
  const restorePath = path.resolve('workspace_restored');

  try {
    await fs.access(snapshotPath);
  } catch {
    throw new Error('Snapshot file does not exist');
  }

  try {
    await fs.access(restorePath);
    throw new Error('workspace_restored already exists');
  } catch (err) {
    if (err.message === 'workspace_restored already exists') {
      throw err;
    }
  }

  try {
    const data = await fs.readFile(snapshotPath, 'utf8');
    const snapshot = JSON.parse(data);

    await fs.mkdir(restorePath);

    for (const entry of snapshot.entries) {
      const targetPath = path.join(restorePath, entry.path);

      if (entry.type === 'directory') {
        await fs.mkdir(targetPath, { recursive: true });
      }

      if (entry.type === 'file') {
        await fs.mkdir(path.dirname(targetPath), { recursive: true });

        const buffer = Buffer.from(entry.content, 'base64');
        await fs.writeFile(targetPath, buffer);
      }
    }

  } catch {
    throw new Error('FS operation failed');
  }
};

await restore();