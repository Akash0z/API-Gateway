const {MongoClient} = require("mongodb");

let db;

//for ignoring dns error while connecting to mongodb
const dns = require('dns');

dns.setServers([
  '1.1.1.1',
  '8.8.8.8'
])

async function connect(uri){
  const client = new MongoClient(uri); //prepares a connection instance using the mongoDB connection string
  await client.connect(); //connection is opened
  db = client.db(); //grabs the database mentioned in the uri and saves that reference into the db variable
  return db;
}

module.exports = {connect, getDb: () => db};
//getDB -> a getter function used to make changes to the database