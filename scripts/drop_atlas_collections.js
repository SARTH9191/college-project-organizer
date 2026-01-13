// Safe script to drop all collections in a MongoDB database.
// Usage: set MONGO_URI to your Atlas connection string and run:
//   node scripts/drop_atlas_collections.js
// The script requires typing 'DROP' to confirm.

const { MongoClient } = require('mongodb');

async function main() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('Please set MONGO_URI environment variable to your Atlas connection string.');
    process.exit(1);
  }

  console.warn('This will drop ALL collections in the database referenced by MONGO_URI.');
  const answer = require('readline-sync').question('Type DROP to confirm: ');
  if (answer !== 'DROP') {
    console.log('Aborting. No changes made.');
    process.exit(0);
  }

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const dbName = client.db().databaseName;
    console.log('Connected to', dbName);
    const db = client.db();
    const collections = await db.collections();
    for (const c of collections) {
      console.log('Dropping collection:', c.collectionName);
      await c.drop();
    }
    console.log('All collections dropped.');
  } catch (err) {
    console.error('Error dropping collections:', err);
  } finally {
    await client.close();
  }
}

main();
