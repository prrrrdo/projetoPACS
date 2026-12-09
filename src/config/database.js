
const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER || process.env.POSTGRES_USER || 'postgres',
    host: process.env.DB_HOST || 'db',
    database: process.env.DB_NAME || process.env.POSTGRES_DB || 'pacs_db',
    password: process.env.DB_PASSWORD || process.env.POSTGRES_PASSWORD,
    port: Number(process.env.DB_PORT || 5432),
    // A tabela de sessões guarda a expiração sem fuso horário.
    options: '-c timezone=UTC',
});

module.exports = pool;
