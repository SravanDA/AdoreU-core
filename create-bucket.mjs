import pg from 'pg'

const { Client } = pg
const client = new Client({
  connectionString: process.env.DIRECT_URL
})

async function main() {
  try {
    await client.connect()
    console.log("Connected to Supabase via pg!")
    console.log("Creating bucket 'avatars' in Supabase Storage...")
    
    await client.query(`
      INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      VALUES ('avatars', 'avatars', true, 5242880, '{"image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"}')
      ON CONFLICT (id) DO UPDATE SET public = true;
    `)
    
    console.log("Creating RLS policies for 'avatars' bucket...")
    
    const policies = [
      `CREATE POLICY "Avatars Public Read" ON storage.objects FOR SELECT TO public USING (bucket_id = 'avatars');`,
      `CREATE POLICY "Avatars Upload" ON storage.objects FOR INSERT TO public WITH CHECK (bucket_id = 'avatars');`,
      `CREATE POLICY "Avatars Update" ON storage.objects FOR UPDATE TO public USING (bucket_id = 'avatars');`,
      `CREATE POLICY "Avatars Delete" ON storage.objects FOR DELETE TO public USING (bucket_id = 'avatars');`
    ]

    for (const p of policies) {
      try {
        await client.query(p)
      } catch (e) {
        // Policy might already exist
      }
    }

    console.log("Bucket 'avatars' successfully configured!")
  } catch (err) {
    console.error("Error creating bucket:", err)
  } finally {
    await client.end()
  }
}

main()
