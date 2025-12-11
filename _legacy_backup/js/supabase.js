const SUPABASE_URL = "https://enmnepjbdljljuxdfvhx.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVubW5lcGpiZGxqbGp1eGRmdmh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0NjI4NDEsImV4cCI6MjA4MTAzODg0MX0.769nImon69B2kJuagFh44HSurh9BIVgJ6oC64_2Jjgk";

// Check if the supabase global object exists (from CDN)
const supabase = window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

if (!supabase) {
    console.error("Supabase client could not be initialized. Make sure the CDN script is loaded.");
}

