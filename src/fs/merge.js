import fs from 'fs/promises';
import { createReadStream, createWriteStream } from 'fs';
import path from 'path';

const merge = async () => {
  const workspace = path.resolve('workspace');
  const partsDir = path.join(workspace, 'parts');
  const outputFile = path.join(workspace, 'merged.txt');

  try {
    await fs.access(partsDir);
  } catch {
    throw new Error('FS operation failed');
  }

  let files = [];

  const args = process.argv;
  const filesIndex = args.indexOf('--files');

  try {
    if (filesIndex !== -1) {
      files = args[filesIndex + 1].split(',');

      for (const file of files) {
        await fs.access(path.join(partsDir, file));
      }
    } else {
      const items = await fs.readdir(partsDir);

      files = items
        .filter((f) => path.extname(f) === '.txt')
        .sort();

      if (files.length === 0) {
        throw new Error();
      }
    }

    const writeStream = createWriteStream(outputFile);

    for (const file of files) {
      const filePath = path.join(partsDir, file);

      await new Promise((resolve, reject) => {
        const readStream = createReadStream(filePath);

        readStream.pipe(writeStream, { end: false });

        readStream.on('end', resolve);
        readStream.on('error', reject);
      });
    }

    writeStream.end();

  } catch {
    throw new Error('FS operation failed');
  }
};

await merge();