import { MongoClient } from 'mongodb';

// URI pro připojení k MongoDB, můžeš mít např. něco jako: mongodb://localhost:27017
const uri = process.env.MONGODB_URI as string

// Vytvoření instance MongoClient
const client = new MongoClient(uri);

export async function connectToDatabase() {
  try {
    // Připojení k databázi
    await client.connect();
    console.log("Připojeno k databázi!");

    // Výběr konkrétní databáze (v tomto případě 'mydatabase')
    const db = client.db('spi-api-web');

    return db;
  } catch (error) {
    console.error("Chyba při připojování k databázi:", error);
  }
}

export async function disconnectFromDatabase() {
    await client.close();
}
