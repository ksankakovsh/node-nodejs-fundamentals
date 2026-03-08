import fs from 'fs/promises';
import { createReadStream } from 'fs';
import path from 'path';
import crypto from 'crypto';

const calculateHash = (filePath) =>
  new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = createReadStream(filePath);

    stream.on('data', (data) => hash.update(data));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });

const verify = async () => {
  const checksumsPath = path.resolve('checksums.json');

  try {
    await fs.access(checksumsPath);
  } catch {
    throw new Error('FS operation failed');
  }

  try {
    const data = await fs.readFile(checksumsPath, 'utf8');
    const checksums = JSON.parse(data);

    for (const [fileName, expectedHash] of Object.entries(checksums)) {
      try {
        const actualHash = await calculateHash(path.resolve(fileName));

        if (actualHash === expectedHash) {
          console.log(`${fileName} - OK`);
        } else {
          console.log(`${fileName} - FAIL`);
        }
      } catch {
        console.log(`${fileName} - FAIL`);
      }
    }
  } catch {
    throw new Error('FS operation failed');
  }
};

await verify();