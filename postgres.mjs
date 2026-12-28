import pg from 'pg'

export async function connect(connectionString,products){
 const pool=new pg.Pool({connectionString,max:4,connectionTimeoutMillis:10000,idleTimeoutMillis:10000})
 pool.on('error',()=>console.error('Postgres connection interrupted'))
 const client=await pool.connect()
 try{
 await client.query('BEGIN')
 await client.query('SELECT pg_advisory_xact_lock(824763)')
 await client.query(`
 CREATE TABLE IF NOT EXISTS shop(singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),data text NOT NULL);
 CREATE TABLE IF NOT EXISTS users(email text PRIMARY KEY,hash text NOT NULL);
 CREATE TABLE IF NOT EXISTS orders(id text PRIMARY KEY,owner text,data text NOT NULL,rowid bigint GENERATED ALWAYS AS IDENTITY);
 CREATE UNIQUE INDEX IF NOT EXISTS gateway_id ON orders ((data::jsonb->>'gateway'));
 CREATE TABLE IF NOT EXISTS reviews(product text,owner text,rating integer,body text,name text,created bigint,PRIMARY KEY(product,owner));
 `)
 await client.query('INSERT INTO shop(data) VALUES ($1) ON CONFLICT DO NOTHING',[JSON.stringify({products,rev:1,code:'HELLO10',discount:10})])
 await client.query('COMMIT')
 }catch(err){await client.query('ROLLBACK');throw err}finally{client.release()}
 return {
 postgres:true,
 exec:sql=>pool.query(sql),
 prepare(sql){
 let index=0
 const text=sql.replaceAll('?',()=>'$'+(++index))
 async function query(...args){
 const result=await pool.query(text,args)
 for(const row of result.rows)for(const key of ['created','visitors','views','adds','viewers'])if(row[key]!=null)row[key]=Number(row[key])
 return result
 }
 return {get:async(...args)=>(await query(...args)).rows[0],all:async(...args)=>(await query(...args)).rows,run:async(...args)=>({changes:(await query(...args)).rowCount})}
 }
 }
}
