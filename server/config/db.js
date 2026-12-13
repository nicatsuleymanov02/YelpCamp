import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

/**
 * MONGODB_URI verilibsə (məsələn MongoDB Atlas) ona qoşulur.
 * Verilməyibsə, lokal iş üçün real mongod prosesi başladılır və
 * data server/.mongo-data qovluğunda saxlanılır (server yenidən başladıqda itmir).
 */
let memoryServer = null

export async function connectDB() {
  const uri = process.env.MONGODB_URI

  if (uri) {
    await mongoose.connect(uri)
    console.log('✅ MongoDB (xarici) bağlantısı hazırdır.')
    return { mode: 'external' }
  }

  const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const dbPath = path.join(serverDir, '.mongo-data')
  fs.mkdirSync(dbPath, { recursive: true })

  memoryServer = await MongoMemoryServer.create({
    instance: { dbPath, storageEngine: 'wiredTiger', launchTimeout: 60000 },
  })

  await mongoose.connect(memoryServer.getUri(), { dbName: 'yelpkamp' })
  console.log('✅ Lokal MongoDB hazırdır:', dbPath)
  return { mode: 'local', dbPath }
}

export async function disconnectDB() {
  await mongoose.connection.dropDatabase().catch(() => {})
  await mongoose.disconnect()
  if (memoryServer) await memoryServer.stop()
}
