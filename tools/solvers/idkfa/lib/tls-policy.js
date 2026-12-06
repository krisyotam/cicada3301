const tls = require('node:tls');

const policy = Object.freeze({
    minVersion: 'TLSv1.3',
    maxVersion: 'TLSv1.3',
    ecdhCurve: 'X25519MLKEM768'
});

const ircOptions = (server, options = {}) =>
{
    if (Number(process.versions.node.split('.')[0]) < 24)
        throw new Error('IRC requires Node 24+ with X25519MLKEM768 support');

    const secure = typeof options.secure === 'object' && options.secure !== null ? options.secure : {};
    const contextOptions = Object.assign({}, secure, policy, { secureProtocol: undefined });
    let secureContext;
    try { secureContext = tls.createSecureContext(contextOptions); }
    catch (error) { throw new Error('IRC requires TLS 1.3 and X25519MLKEM768 support', { cause: error }); }

    return Object.assign({}, options, {
        // Use the TLS service port by default; preserve explicit operator ports.
        port: options.port === undefined ? 6697 : options.port,
        selfSigned: false,
        certExpired: false,
        secure: Object.assign({}, secure, policy, {
            secureContext,
            secureProtocol: undefined,
            rejectUnauthorized: true,
            checkServerIdentity: tls.checkServerIdentity,
            servername: secure.servername === undefined ? server : secure.servername,
            // Do not reuse an externally supplied socket, PSK or old session
            // that could bypass this connection's certificate/group policy.
            socket: undefined,
            pskCallback: undefined,
            session: undefined
        })
    });
};

const httpsOptions = () =>
{
    if (Number(process.versions.node.split('.')[0]) < 24)
        throw new Error('HTTPS requires Node 24+ with X25519MLKEM768 support');
    try { tls.createSecureContext(policy); }
    catch (error) { throw new Error('HTTPS requires TLS 1.3 and X25519MLKEM768 support', { cause: error }); }
    return Object.assign({}, policy, { rejectUnauthorized: true, checkServerIdentity: tls.checkServerIdentity });
};

module.exports = { ircOptions, httpsOptions };
