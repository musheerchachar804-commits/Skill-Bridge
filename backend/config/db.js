const mongoose = require('mongoose');

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const isProduction = process.env.NODE_ENV === 'production';

let mongodInstance = null;
let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    if (isServerless || isProduction) {
      throw new Error('MONGODB_URI environment variable is not configured.');
    }

    console.warn('[Database] MONGODB_URI not set. Starting embedded MongoDB server for local development...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongodInstance = await MongoMemoryServer.create();
    connectionPromise = mongoose.connect(mongodInstance.getUri());
    try {
      await connectionPromise;
      console.log('[Database] Embedded MongoDB connected successfully.');
      return mongoose.connection;
    } catch (err) {
      connectionPromise = null;
      throw err;
    }
  }

  connectionPromise = mongoose
    .connect(uri, {
      serverSelectionTimeoutMS: 5000
    })
    .then(() => {
      console.log(`[Database] MongoDB connected successfully to: ${mongoose.connection.host}/${mongoose.connection.name}`);
      return mongoose.connection;
    })
    .catch(async (err) => {
      connectionPromise = null;
      if (isServerless || isProduction) {
        console.error(`[Database] MongoDB connection failed: ${err.message}`);
        throw err;
      }

      console.warn(`[Database] Standard MongoDB connection failed: ${err.message}`);
      console.log('[Database] Initializing embedded MongoDB server for seamless local execution...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongodInstance = await MongoMemoryServer.create();
      const memoryUri = mongodInstance.getUri();
      await mongoose.connect(memoryUri);
      console.log(`[Database] Embedded MongoDB connected successfully at: ${memoryUri}`);
      return mongoose.connection;
    });

  return connectionPromise;
};

const disconnectDB = async () => {
  try {
    connectionPromise = null;
    await mongoose.disconnect();
    if (mongodInstance) {
      await mongodInstance.stop();
      mongodInstance = null;
    }
  } catch (err) {
    console.error('[Database] Disconnect error:', err.message);
  }
};

module.exports = { connectDB, disconnectDB };
