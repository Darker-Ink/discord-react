import { HOST } from './addresses';
import { NEVER } from './caching';

const PAGE = `<!doctype html>
<html lang="en-US">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Inkcord has moved</title>
    <style>
      body {
        max-width: 32em;
        margin: 15vh auto;
        padding: 0 24px;
        color: #16171f;
        background: #fff;
        font: 18px/1.55 system-ui, sans-serif;
      }

      a {
        color: #3f4bd1;
      }
    </style>
  </head>
  <body>
    <h1>Inkcord has moved</h1>
    <p>It's at <a href="https://${HOST}/">${HOST}</a> now. You have to log in again there.</p>
  </body>
</html>
`;

const HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': NEVER,
};

/** What's left at the old address, for people who have it saved. */
export const getMovedPage = () => new Response(PAGE, { status: 410, headers: HEADERS });
