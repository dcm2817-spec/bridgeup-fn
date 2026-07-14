// supabaseClient.js
// -----------------------------------------------------------------------
// Central Supabase client shared by every page.
//
// NOTE on the import below: this project has no bundler (no npm, no
// webpack/vite build step) — it's plain HTML/CSS/JS loaded straight in
// the browser. A bare specifier like "@supabase/supabase-js" only
// resolves inside a build tool, so it will throw in a browser. Using the
// esm.sh CDN build gives the exact same `createClient` API over a URL the
// browser can actually fetch. If you later move this project into a
// bundler-based setup (Vite, Next.js, etc.), swap this one line back to
// the bare "@supabase/supabase-js" import and run `npm install`.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Replace these two values with your project's real credentials:
// Supabase Dashboard -> Project Settings -> API.
const SUPABASE_URL = "https://hmemcurrxiktykfwzxxd.supabase.co"
const SUPABASE_ANON_KEY = "sb_publishable_xptPXqbWXN7XhctlNC7TCQ_jf8WUR7Q"

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
