import { DatabaseSync } from 'node:sqlite'
import { campsites, TRAINING_PASSWORD, users } from './data.ts'
import { hashPassword } from './passwords.ts'

export function openDatabase(file: string) {
  const db = new DatabaseSync(file)

  db.exec(`
    CREATE TABLE IF NOT EXISTS campsites (
      id INTEGER PRIMARY KEY, parkId INTEGER, name TEXT, type TEXT, price INTEGER, maxGuests INTEGER
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, role TEXT, password TEXT
    );
    CREATE TABLE IF NOT EXISTS waitlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT, userId INTEGER, campsiteId INTEGER,
      "from" TEXT, "to" TEXT, offeredUntil INTEGER
    );
    CREATE TABLE IF NOT EXISTS photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT, campsiteId INTEGER, caption TEXT, type TEXT, data BLOB
    );
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT, campsiteId INTEGER, name TEXT, guests INTEGER,
      "from" TEXT, "to" TEXT, total INTEGER, userId INTEGER
    );
  `)

  const insert = db.prepare('INSERT OR IGNORE INTO campsites VALUES (:id, :parkId, :name, :type, :price, :maxGuests)')
  for (const campsite of campsites) insert.run(campsite)
  const insertUser = db.prepare('INSERT OR IGNORE INTO users VALUES (:id, :name, :email, :role, :password)')
  for (const user of users) insertUser.run({ ...user, password: hashPassword(TRAINING_PASSWORD) })

  return db
}

export type Database = DatabaseSync
