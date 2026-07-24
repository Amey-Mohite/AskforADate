/* Web3Forms' free tier only accepts submissions from the browser — server-side
   calls are rejected with "Pro plan is required". So the browser has to make the
   call, which means it has to have the key.

   This endpoint hands the key to the page at runtime instead of baking it into
   app.js. The key is still public (anyone can read it from the network tab —
   that is how Web3Forms is designed), but it never enters the repository. Lock
   the form to your domain in the Web3Forms dashboard to stop it being reused. */

module.exports = (req, res) => {
  const key = process.env.WEB3FORMS_KEY;
  res.setHeader('Cache-Control', 'no-store');
  if (!key) {
    res.status(501).json({ error: 'WEB3FORMS_KEY is not set' });
    return;
  }
  res.status(200).json({ key });
};
