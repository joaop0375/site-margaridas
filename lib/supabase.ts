import { createClient, SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

// Cria o client só na primeira chamada (em runtime), não ao importar o módulo.
// Assim o `next build` não depende das variáveis do Supabase (ex.: deploys de Preview).
export function getSupabase(): SupabaseClient {
    if (!client) {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
        const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
        client = createClient(supabaseUrl, supabaseKey);
    }
    return client;
}
