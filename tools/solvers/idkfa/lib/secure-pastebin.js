const Pastebin = require('pastebin-js');
const { request, EnvHttpProxyAgent } = require('undici');
const { httpsOptions } = require('./tls-policy');

// Preserve pastebin-js 0.5.1's forms, validation and user-key authentication.
// Its two transport delegation methods are pinned and tested against that SDK.
// The stock transport hardcodes HTTP and has no public TLS injection option.
class SecurePastebin extends Pastebin
{
    async _transport(path, params, method)
    {
        const url = new URL(path);
        if (url.origin === 'http://pastebin.com') url.protocol = 'https:';
        if (url.protocol !== 'https:') throw new Error('Pastebin requires HTTPS');

        const tls = httpsOptions();
        const dispatcher = new EnvHttpProxyAgent({
            connect: tls, requestTls: tls, proxyTls: tls,
            // Retain request 2.88.2's uppercase-first proxy precedence.
            httpProxy: process.env.HTTP_PROXY || process.env.http_proxy || '',
            httpsProxy: process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy || '',
            noProxy: process.env.NO_PROXY || process.env.no_proxy || ''
        });
        const headers = { 'User-Agent': 'Pastebin-js/0.5.1', 'Cache-Control': 'no-cache' };
        let body;
        if (method === 'GET') url.search = new URLSearchParams(params || {}).toString();
        else
        {
            headers['Content-Type'] = 'application/x-www-form-urlencoded';
            body = new URLSearchParams(params || {}).toString();
        }

        try
        {
            let target = url;
            for (let redirects = 0; ; redirects++)
            {
                const response = await request(target, {
                    dispatcher, method, headers, body,
                    signal: AbortSignal.timeout(4000),
                    headersTimeout: 4000, bodyTimeout: 4000,
                    maxRedirections: 0
                });
                // request 2.88.2 follows GET redirects, but not POST redirects.
                if (method === 'GET' && response.statusCode >= 300 && response.statusCode < 400 && response.headers.location)
                {
                    await response.body.dump();
                    const next = new URL(response.headers.location, target);
                    if (next.protocol !== 'https:') throw new Error('Pastebin redirects require HTTPS');
                    if (redirects >= 10) throw new Error('Pastebin redirect limit exceeded');
                    target = next;
                    continue;
                }
                const text = await response.body.text();
                if (response.statusCode === 404 && method === 'GET') throw new Error('Error 404, paste not found!');
                if (response.statusCode !== 200) throw new Error('Unknown error, status: ' + response.statusCode);
                if (text.length === 0) throw new Error('Empty response');
                if (text.includes('Bad API request') || (method === 'POST' && text.includes('Post limit')))
                    throw new Error('Pastebin API rejected the request');
                return method === 'POST' && text.startsWith('http') ? text.replace('http://pastebin.com/', '') : text;
            }
        }
        finally { await dispatcher.close(); }
    }

    _getApi(path, params) { return this._transport(path, params, 'GET'); }
    _postApi(path, params) { return this._transport(path, params, 'POST'); }
}

module.exports = SecurePastebin;
