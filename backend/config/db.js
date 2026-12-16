const mongoose = require('mongoose');

let mongodInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb+srv://musheerahmed123804_db_user:EUdIghVQv94Pl0FN@cluster0.z9ej1ba.mongodb.net/';

  try {
    // Attempt standard connection with 3-second server selection timeout
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log(`[Database] MongoDB connected successfully to: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    console.warn(`[Database] Standard MongoDB connection to ${uri} failed: ${err.message}`);
    console.log('[Database] Initializing embedded MongoDB server for seamless zero-setup execution...');
    
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongodInstance = await MongoMemoryServer.create();
      const memoryUri = mongodInstance.getUri();
      
      await mongoose.connect(memoryUri);
      console.log(`[Database] Embedded MongoDB connected successfully at: ${memoryUri}`);
    } catch (fallbackError) {
      console.error('[Database] Fatal: Failed to connect to both primary and fallback MongoDB instances:', fallbackError.message);
      process.exit(1);
    }
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongodInstance) {
      await mongodInstance.stop();
    }
  } catch (err) {
    console.error('[Database] Disconnect error:', err.message);
  }
};

module.exports = { connectDB, disconnectDB };
