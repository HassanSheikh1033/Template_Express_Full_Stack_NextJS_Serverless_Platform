import mongoose from 'mongoose';

const MONGODB_URI = process.env.NEXT_MONGO_URL || 'mongodb+srv://Hassan:Hassan@cluster0.io78u.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable');
}

declare global {
  var mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

global.mongoose = global.mongoose || { conn: null, promise: null };

export async function connectToDatabase() {
  const cached = global.mongoose as {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI).then((mongoose) => {
      return mongoose;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}


