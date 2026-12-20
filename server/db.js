import pg from 'pg'

const { Pool } = pg

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || 'postgres://parseh:parseh_dev_pw@db:5432/parseh',
  max: 10,
})

export const query = (text, params) => pool.query(text, params)

export async function waitForDb(attempts = 30, delayMs = 1000) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      await pool.query('select 1')
      return
    } catch (error) {
      if (i === attempts - 1) throw error
      await new Promise((resolve) => setTimeout(resolve, delayMs))
    }
  }
}
