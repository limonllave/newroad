import { PrismaClient } from '@prisma/client'
import path from 'path'
import fs from 'fs'
import os from 'os'

const prismaClientSingleton = () => {
  let dbUrl = 'file:../prisma/dev.db';

  if (process.env.NODE_ENV === 'production') {
    const originalPath = path.join(process.cwd(), 'prisma', 'dev.db');
    const tmpPath = path.join(os.tmpdir(), 'dev.db');

    // Copy the database to tmp so SQLite can have write access for its WAL files
    if (!fs.existsSync(tmpPath)) {
      try {
        fs.copyFileSync(originalPath, tmpPath);
        console.log('Successfully copied SQLite DB to ' + tmpPath);
      } catch (err) {
        console.error('Failed to copy SQLite database:', err);
      }
    }
    dbUrl = `file:${tmpPath}`;
  }

  return new PrismaClient({
    datasources: {
      db: {
        url: dbUrl,
      },
    },
  })
}

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>
}

export const db = globalThis.prismaGlobal ?? prismaClientSingleton()

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = db
