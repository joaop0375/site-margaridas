import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://fqgmabegiynkafivgzto.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZxZ21hYmVnaXlua2FmaXZnenRvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NDI5MDI2MCwiZXhwIjoyMDk5ODY2MjYwfQ.krR66L32Ba-jVJ0OfCVKqknKBTgqX2-EM11lFshXtT0";

const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
    try {
        console.log('Testing upload to data bucket...');
        const jsonString = JSON.stringify([{ title: "Test", category: "Test", images: [] }], null, 4);
        
        const { data, error } = await supabase.storage
            .from('data')
            .upload('portfolio.json', jsonString, {
                contentType: 'application/json',
                upsert: true
            });
            
        if (error) {
            console.error('Upload Error:', error);
        } else {
            console.log('Upload Success:', data);
        }
    } catch (e) {
        console.error('Exception:', e);
    }
}

test();
