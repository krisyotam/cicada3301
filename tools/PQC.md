# Transport requirements

These changes apply to executable research tools. Historical signed messages,
public identities, archived certificate examples and puzzle algorithms retain
their original bytes and interpretation. Nothing here rotates credentials,
issues certificates, deploys a service or establishes PQ authentication.

## Enforced paths

| Path | Required transport and compatibility |
| --- | --- |
| `solvers/jbo-tools/experiments.py`, via `pq_requests.py` | OEIS and Pastebin GETs use Requests 2.34.2 and urllib3 2.8.0. Python 3.15+ must expose `SSLContext.set_groups()`, and OpenSSL must accept `X25519MLKEM768`. Both TLS bounds are 1.3; there is no classical group or retry. HTTP redirect targets fail before connection. Requests retains its response, streaming, cookies, authentication, CA override, client-certificate and proxy handling. HTTPS proxies receive a separate hybrid-only TLS context. |
| `solvers/idkfa/irc`, via `lib/tls-policy.js` | Node 24+ must accept `X25519MLKEM768` in `tls.createSecureContext()`. The pinned node-irc 0.5.2 receives verified TLS 1.3 with that sole group, including reconnects. Existing IRC credentials, channels, CA/client-certificate options and explicit ports remain configured by the operator. The default port is 6697. An explicitly configured plaintext-service port must be upgraded by its operator; no port probing or plaintext retry occurs. Network failures report their error code. |
| `solvers/idkfa/lib/pastebin.js`, via `lib/secure-pastebin.js` | The exact pastebin-js 0.5.1 form validation and user-key login flow remain in use. Its two transport delegation methods now use Undici 8.14.1 with TLS 1.3 and only `X25519MLKEM768`. This glue is tied to the pinned SDK methods and must be rechecked before any SDK upgrade. Both target and HTTPS-proxy TLS options are enforced. Proxy credentials, uppercase-first proxy precedence and no-proxy routing remain supported. GET redirects remain supported over HTTPS; POST redirects remain unfollowed, matching request 2.88.2. API form fields, public/private paste settings, callback results and four-second request limits are retained. The SDK's old plaintext request implementation is not called. |
| `solvers/ibotpeaches/scripts/download_iso.sh` | The download uses curl's OpenSSL backend, TLS 1.3, only `X25519MLKEM768`, certificate verification and HTTPS-only redirects. Unsupported backends/groups fail; there is no Wget or classical retry. Existing ISO paths, MD5 checks and extraction behavior are retained. These flags protect the origin TLS connection. The curl CLI has no independent HTTPS-proxy group/minimum-version controls; an optional HTTPS proxy is a remaining unsupported leg, not an end-to-end PQ guarantee. |
| `solvers/archive-tool/static.html` | jQuery now uses HTTPS at the same hostname and path. Markup, layout and resource-version behavior remain intact. Browser HTML cannot require a TLS version or group. |

## Verification and rollout limits

On 2026-12-06, credential-free OpenSSL handshakes negotiated verified TLS 1.3
with `X25519MLKEM768` at OEIS, Pastebin, code.jquery.com,
cdnjs.cloudflare.com and fonts.googleapis.com. Node's actual TLS policy also
negotiated that group at OEIS and Pastebin. These observations do not establish
future edge behavior or support at an uninspected IRC server. The observed
handshake signatures were classical ECDSA P-256, not PQ signatures. No CA or
provider PQ authentication claim follows from successful hybrid KEX.

connortumbleson.com rejected the TLS 1.3 handshake with protocol-version alert
70. Its ISO download will fail under this policy until the host operator
upgrades TLS and hybrid-group support. The download feature remains implemented.
No ISO was downloaded, extracted or booted during validation.

Focused tests on Sophia used synthetic IRC/Pastebin credentials and in-memory
transports injected before client construction. They exercised the exact
node-irc source, the pinned Pastebin SDK's public/private forms and login,
Undici's real request implementation with MockAgent, proxy TLS options, GET/POST
redirect behavior, runtime failures, Requests response streaming and HTTP
downgrade rejection, and the ISO script with synthetic commands. The SDK fixture
used in-memory Q/underscore substitutes; no full dependency installation or
application execution was performed. Python 3.14 was available, so its
preconnection rejection was tested. The Python 3.15 group-setting contract was
tested with an in-memory SSL context, not a real Python 3.15 handshake. That
runtime integration gate remains unrun. No listener, hosted CI or service
mutation was used.

## Remaining work, owners and triggers

| Remaining issue | Owner, proposed containment/detection and follow-up trigger |
| --- | --- |
| Python runtime rollout and IRC peer inventory | Kris and the IRC operator: provision an approved Python 3.15+ runtime separately, run the real Requests handshake gate, and confirm the configured IRC TLS port and hybrid support without disclosing credentials. Detect policy failures by runtime exceptions and network error codes. Do not weaken these defaults for older runtimes or peers. |
| ISO peer and optional HTTPS-proxy leg | Kris, archive host and proxy operator: upgrade the ISO host, then retest nonsecret TLS negotiation. For an HTTPS proxy, review a client exposing independent proxy TLS version/group controls before claiming full-path protection. Restrict this research path to public inputs; no live mitigation was applied. Revisit when the peer or proxy client changes. |
| Browser/CDN/demo policy and CA roots | Kris, Cloudflare cdnjs, Google Fonts, jQuery CDN and the upstream GitHub Pages demo operator: retain verified local research copies and separately inventory browser policy and public certificate chains before intended online use. OS/Node/browser stores and Requests' certifi remain trust sources; no deployed issuer/root inventory is established. Hybrid KEX does not upgrade certificates. |
| Historical RSA/SHA-1 authentication and OpenPGP.js | Kris, original Cicada signer and OpenPGP.js maintainers: preserve originals and independently dated provenance. RSA-4096 is interim classical authentication; legacy SHA-1 remains collision-sensitive. Vendored OpenPGP.js 2.6.1 uses incompatible v2 APIs. The checked released v6.3.3 enum still has no PQ public-key algorithms. Keep verification isolated from credentials and corroborate with a maintained offline verifier. Revisit after a released compatible PQ implementation and authenticated identity transition. |
| Archived futorcap RSA-2048 CA, RSA envelope and TCP | Kris and any future operator: retain dormant original examples. Explicit reuse requires a separately reviewed protocol, trust and certificate rollout. Plan interoperable ML-DSA/SLH-DSA certificates, or RSA-3072+/P-384 interim where necessary. Do not generate keys or replace historical certificates here. |
| MD5 ISO authenticity | Kris and upstream archive maintainer: do not boot or trust media based on MD5. Obtain an independently authenticated SHA-256/512 manifest or signature before changing verification. Revisit when trusted stronger provenance becomes available. |
| SHA-1 package integrity and dormant dependencies | Kris and upstream maintainers/registries: exact legacy dependencies, including request, remain in archived graphs. Do not treat these graphs as audited or install them with hooks. Revisit with trusted-byte provenance and controlled lock regeneration during active maintenance. The added Undici package uses registry SHA-512 integrity; this does not upgrade old entries. |
| Ink SSH identity/KEX and dormant onion/Flask examples | Kris, Ink and future service operators: retain internal-only forge access and host-key validation. Separate infrastructure maintenance must inventory SSH algorithms and plan hybrid KEX plus authentication migration. Any revival of dormant listeners requires its own front-end, TLS, CA and runtime assessment. No infrastructure or listener was changed. |

Only the original signer can authorize a successor Cicada identity. A future
custodian may separately attest preserved artifacts using ML-DSA/SLH-DSA under
its own identity. Reissuing certificates, changing trust roots, rotating
credentials and re-signing artifacts remain plans requiring a separate rollout.

## Primary API evidence

- [Python 3.15 SSL groups](https://docs.python.org/3.15/library/ssl.html#ssl.SSLContext.set_groups), including the distinction from server-only `set_ecdh_curve()`.
- [Requests adapter API](https://requests.readthedocs.io/en/latest/api/#requests.adapters.HTTPAdapter.build_connection_pool_key_attributes) and [urllib3 HTTPS proxy context](https://urllib3.readthedocs.io/en/stable/reference/urllib3.poolmanager.html#urllib3.ProxyManager).
- [Node TLS options](https://nodejs.org/api/tls.html#tlscreatesecurecontextoptions) and [node-irc v0.5.2 transport source](https://github.com/martynsmith/node-irc/blob/v0.5.2/lib/irc.js).
- [Undici 8.14.1 proxy routing and TLS propagation](https://github.com/nodejs/undici/blob/v8.14.1/lib/dispatcher/env-http-proxy-agent.js) and [independent target/proxy connectors](https://github.com/nodejs/undici/blob/v8.14.1/lib/dispatcher/proxy-agent.js).
- [curl options](https://curl.se/docs/manpage.html), including `--curves`, `--tlsv1.3`, `--tls-max`, `--proto-redir` and the separately limited HTTPS-proxy controls.
- [Released OpenPGP.js 6.3.3 algorithms](https://github.com/openpgpjs/openpgpjs/blob/v6.3.3/src/enums.js).
