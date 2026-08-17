import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const envFile = fs.readFileSync('.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
        env[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
    const dataPath = path.join(process.cwd(), 'data', 'portfolio.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

    const bucket = 'images';
    let changed = false;

    for (const item of data) {
        const safeCategory = item.category.replace(/[^a-zA-Z0-9/._-]/g, '_');
        const safeTitle = item.title.replace(/[^a-zA-Z0-9/._-]/g, '_');
        const folder = `portfolio/${safeCategory}/${safeTitle}`;

        for (let i = 0; i < item.images.length; i++) {
            const imgUrl = item.images[i];
            
            // Check if it's already in the correct folder
            if (imgUrl.includes(`/public/images/${folder}/`)) continue;

            // Extract the old path after /public/images/
            const parts = imgUrl.split('/public/images/');
            if (parts.length < 2) continue;
            
            const oldPath = parts[1].split('?')[0]; // e.g. portfolio/loiro-iluminado.jpg
            const filename = path.basename(oldPath); // e.g. loiro-iluminado.jpg
            const newPath = `${folder}/${filename}`;

            console.log(`Moving ${oldPath} -> ${newPath}`);

            const { data: moveData, error: moveError } = await supabase.storage
                .from(bucket)
                .move(oldPath, newPath);

            if (moveError) {
                console.error(`Error moving ${oldPath}:`, moveError.message);
                // If it fails, maybe it's already moved or doesn't exist, we will update the URL anyway
                // or we could skip. Let's update the URL anyway so it's consistent.
            }

            const { data: urlData } = supabase.storage
                .from(bucket)
                .getPublicUrl(newPath);

            item.images[i] = urlData.publicUrl;
            changed = true;
        }
    }

    if (changed) {
        fs.writeFileSync(dataPath, JSON.stringify(data, null, 4));
        console.log('Saved updated portfolio.json to disk');

        // Now post it to the API
        const res = await fetch('http://localhost:3000/api/portfolio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (res.ok) {
            console.log('Successfully uploaded updated portfolio.json to Supabase data bucket');
        } else {
            console.error('Failed to upload portfolio.json via API', await res.text());
        }
    } else {
        console.log('No changes needed');
    }
}

run();
