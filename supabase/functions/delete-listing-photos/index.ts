// Deletes listing photos from Cloudinary. The API secret only lives here
// (as an Edge Function secret), never in the app.
import { createClient } from 'npm:@supabase/supabase-js@2';

const MAX_IDS = 10;

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'unauthorized' }, 401);

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!);
  const { data, error } = await supabase.auth.getClaims(token);
  const userId = data?.claims?.sub;
  if (error || !userId) return json({ error: 'unauthorized' }, 401);

  const body = await req.json().catch(() => null);
  const publicIds: unknown = body?.publicIds;
  if (
    !Array.isArray(publicIds) ||
    publicIds.length === 0 ||
    publicIds.length > MAX_IDS ||
    !publicIds.every((id) => typeof id === 'string')
  ) {
    return json({ error: 'invalid_public_ids' }, 400);
  }

  // Photos are uploaded under "<vendorId>/", so a user can only delete their own.
  if (!publicIds.every((id: string) => id.startsWith(`${userId}/`) && !id.includes('..'))) {
    return json({ error: 'forbidden' }, 403);
  }

  const cloudName = Deno.env.get('CLOUDINARY_CLOUD_NAME');
  const apiKey = Deno.env.get('CLOUDINARY_API_KEY');
  const apiSecret = Deno.env.get('CLOUDINARY_API_SECRET');
  if (!cloudName || !apiKey || !apiSecret) return json({ error: 'cloudinary_not_configured' }, 500);

  for (const publicId of publicIds as string[]) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = await sha1Hex(`public_id=${publicId}&timestamp=${timestamp}${apiSecret}`);
    const form = new FormData();
    form.append('public_id', publicId);
    form.append('timestamp', timestamp);
    form.append('api_key', apiKey);
    form.append('signature', signature);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
      method: 'POST',
      body: form,
    });
    if (!response.ok) return json({ error: 'cloudinary_destroy_failed', publicId }, 502);
  }

  return json({ deleted: publicIds.length });
});

async function sha1Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function json(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
