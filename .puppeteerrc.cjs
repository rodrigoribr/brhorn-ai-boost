// No build do Cloudflare Pages o prerender usa o @sparticuz/chromium (ver prerender.js),
// então o Chrome do puppeteer (~150 MB, baixado no npm install) não é necessário e
// travava a instalação. Local e Vercel seguem como antes.
module.exports = {
  skipDownload: Boolean(process.env.CF_PAGES),
};
