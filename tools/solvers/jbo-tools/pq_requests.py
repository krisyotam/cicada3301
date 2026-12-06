"""Requests transport for public puzzle downloads, requiring hybrid TLS."""

import ssl
from urllib.parse import urlsplit

import requests
from requests.adapters import HTTPAdapter
from requests.exceptions import SSLError
from requests.utils import DEFAULT_CA_BUNDLE_PATH


def _context(cafile=None):
    # Python 3.15 exposes the supported client group API. Older Python versions
    # must fail before connecting; set_ecdh_curve is not a client substitute.
    if not hasattr(ssl.SSLContext, 'set_groups'):
        raise RuntimeError('Puzzle downloads require Python 3.15+ with SSLContext.set_groups and X25519MLKEM768 support')
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    context.minimum_version = ssl.TLSVersion.TLSv1_3
    context.maximum_version = ssl.TLSVersion.TLSv1_3
    try:
        context.set_groups('X25519MLKEM768')
    except (ssl.SSLError, ValueError) as error:
        raise RuntimeError('Puzzle downloads require OpenSSL with X25519MLKEM768 support') from error
    if cafile:
        context.load_verify_locations(cafile=cafile)
    return context


class HybridTLSAdapter(HTTPAdapter):
    def __init__(self):
        self._contexts = {}
        # Capability check before any request or proxy connection.
        _context()
        super().__init__()

    def build_connection_pool_key_attributes(self, request, verify, cert=None):
        if not verify:
            raise SSLError('Puzzle downloads require certificate verification')
        host, settings = super().build_connection_pool_key_attributes(request, verify, cert)
        # Keep CA and client-certificate pools separate. In particular, never
        # mix an explicitly supplied CA bundle with Requests' default roots.
        key = (verify, tuple(cert) if isinstance(cert, (list, tuple)) else cert)
        if key not in self._contexts:
            self._contexts[key] = _context(DEFAULT_CA_BUNDLE_PATH if verify is True else None)
        settings['ssl_context'] = self._contexts[key]
        return host, settings

    def proxy_manager_for(self, proxy, **proxy_kwargs):
        if urlsplit(proxy).scheme.lower() == 'https' and proxy not in self.proxy_manager:
            context = _context()
            context.load_default_certs()
            proxy_kwargs['proxy_ssl_context'] = context
        return super().proxy_manager_for(proxy, **proxy_kwargs)

    def send(self, request, **kwargs):
        # Requests handles redirects in Session and selects an adapter for every
        # hop. Mount this adapter on HTTP too, so downgrade targets never connect.
        if urlsplit(request.url).scheme.lower() != 'https':
            raise SSLError('Puzzle downloads and redirects require HTTPS')
        return super().send(request, **kwargs)


def get(url, **kwargs):
    # Match requests.get's short-lived Session, response and streaming behavior.
    with requests.Session() as session:
        adapter = HybridTLSAdapter()
        session.mount('https://', adapter)
        session.mount('http://', adapter)
        return session.get(url, **kwargs)
