import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer: MongoMemoryServer | null = null;

export const connectDB = async (): Promise<string> => {
  const uri = process.env.MONGODB_URI;

  if (uri) {
    try {
      await mongoose.connect(uri);
      console.log(`[MongoDB] Connected to external database: ${uri}`);
      return uri;
    } catch (err) {
      console.warn(`[MongoDB] Could not connect to MONGODB_URI. Falling back to MongoMemoryServer...`, err);
    }
  }

  // Fallback to in-memory server so it works out-of-the-box everywhere!
  try {
    mongoMemoryServer = await MongoMemoryServer.create();
    const memUri = mongoMemoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`[MongoDB Memory Server] Connected successfully to in-memory instance: ${memUri}`);
    return memUri;
  } catch (memErr) {
    console.error(`[MongoDB] Failed to start MongoMemoryServer:`, memErr);
    throw memErr;
  }
};

export const closeDB = async () => {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
};
