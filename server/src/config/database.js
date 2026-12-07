const mongoose = require('mongoose');

let isConnected = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('  MONGODB_URI not set — running with in-memory store.');
    console.warn('   Add MONGODB_URI to server/.env to enable persistence.');
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    isConnected = true;
    const dbName = mongoose.connection.db.databaseName;
    console.log(`✅ MongoDB connected — database: "${dbName}"`);
    return true;
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.warn('   Falling back to in-memory store.');
    return false;
  }
}

function getIsConnected() {
  return isConnected;
}

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  console.warn('⚠️  MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  isConnected = true;
  console.log('✅ MongoDB reconnected');
});

module.exports = { connectDB, getIsConnected };
