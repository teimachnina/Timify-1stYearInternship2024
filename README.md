# Timify

Timify is a small book donation and listing app. Express serves the pages in
`frontend/` and exposes the API; MySQL or MariaDB stores books and user accounts.

## Requirements

- Node.js
- MySQL or MariaDB (XAMPP includes MariaDB)

## Local setup

1. Install the Node dependencies:

   ```powershell
   npm install
   ```

2. Create the local database using `database/schema.sql`. For example, open
   that file in MySQL Workbench, connect to your local MySQL or MariaDB server,
   and execute it. The script creates the `timify` database and expected tables
   if they do not already exist; it does not delete existing data.

3. Configure the database variables in the same PowerShell window where you
   will start the app. Use a MySQL account that can access `timify`:

   ```powershell
   $env:DB_HOST = "localhost"
   $env:DB_PORT = "3307"
   $env:DB_USER = "your-mysql-user"
   $env:DB_PASSWORD = "your-mysql-password"
   $env:DB_NAME = "timify"
   ```

   `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` are optional;
   the current defaults are `localhost`, `3307`, `root`, an empty password,
   and `timify`. Prefer a dedicated local account over `root`.

4. Start the server:

   ```powershell
   npm start
   ```

5. Open <http://localhost:3006>.

## Database tables

The schema defines `users` for bcrypt password hashes and `books` for donated
books. The SQL file uses `CREATE TABLE IF NOT EXISTS`; it is an initial setup,
not a migration for an existing database with a different schema.

## Status

This is an early prototype. Automated tests are not configured, and the app
has not been hardened for production use.
