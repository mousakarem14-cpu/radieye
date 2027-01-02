/* Where the site's server-side function lives.
   Fill these two values after the Supabase project and the `report` function exist
   (docs/backend.md, step 5). Both are public: the key is the project's publishable
   (anon) key, which can only call the function, and the function holds the inbox
   address and the mail key. Never put the inbox address or the service_role key here.

   While url and key are empty the site runs exactly as it does today: the report
   panel offers "open as a GitHub issue" and "copy", and sends nothing. */
window.RADIEYE_BACKEND = {
  url: "", // e.g. "https://abcdefghijklmnop.supabase.co/functions/v1/report"
  key: ""  // e.g. "sb_publishable_..." or the legacy anon key
};
