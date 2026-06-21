import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Fallback JSON DB Implementation
class LocalJsonDB {
  constructor() {
    this.dirPath = path.join(__dirname, '../data');
    if (!fs.existsSync(this.dirPath)) {
      fs.mkdirSync(this.dirPath, { recursive: true });
    }
  }

  getFile(collection) {
    const filePath = path.join(this.dirPath, `${collection}.json`);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([], null, 2));
      return [];
    }
    try {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data);
    } catch (err) {
      console.error(`Error reading ${collection}.json:`, err);
      return [];
    }
  }

  saveFile(collection, data) {
    const filePath = path.join(this.dirPath, `${collection}.json`);
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
      return true;
    } catch (err) {
      console.error(`Error writing to ${collection}.json:`, err);
      return false;
    }
  }

  find(collection, query = {}) {
    const items = this.getFile(collection);
    return items.filter(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  }

  findOne(collection, query = {}) {
    const items = this.getFile(collection);
    return items.find(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  }

  create(collection, data) {
    const items = this.getFile(collection);
    const newDoc = {
      _id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
      ...data
    };
    items.push(newDoc);
    this.saveFile(collection, items);
    return newDoc;
  }

  updateOne(collection, query, updateData) {
    const items = this.getFile(collection);
    const index = items.findIndex(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });

    if (index === -1) return null;
    items[index] = {
      ...items[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    this.saveFile(collection, items);
    return items[index];
  }

  updateMany(collection, query, updateData) {
    const items = this.getFile(collection);
    let updatedCount = 0;
    const newItems = items.map(item => {
      let match = true;
      for (let key in query) {
        if (item[key] !== query[key]) {
          match = false;
          break;
        }
      }
      if (match) {
        updatedCount++;
        return {
          ...item,
          ...updateData,
          updatedAt: new Date().toISOString()
        };
      }
      return item;
    });
    this.saveFile(collection, newItems);
    return { modifiedCount: updatedCount };
  }
}

export const localDb = new LocalJsonDB();
export let isUsingMongoDB = false;

export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;
  if (!mongoURI) {
    console.log('⚠️  No MONGO_URI provided in environment. Running with local JSON database fallback.');
    isUsingMongoDB = false;
    return;
  }

  try {
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000 // Timeout fast if DB is offline
    });
    console.log('🌱 Connected to MongoDB successfully.');
    isUsingMongoDB = true;
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    console.log('⚠️  Falling back to local JSON database storage.');
    isUsingMongoDB = false;
  }
};
