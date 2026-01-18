import {CipherAlgorithm, KexAlgorithm, MacAlgorithm, ServerHostKeyAlgorithm} from "ssh2";

const secureCiphers = [
    "chacha20-poly1305@openssh.com",
    "aes128-gcm@openssh.com",
    "aes256-gcm@openssh.com",
    "aes128-ctr",
    "aes192-ctr",
    "aes256-ctr",
] as const satisfies readonly CipherAlgorithm[];

const legacyCiphers = [
    "3des-cbc",
    "aes256-cbc",
    "aes192-cbc",
    "aes128-cbc",
    "arcfour256",
    "arcfour128",
    "arcfour",
    "blowfish-cbc",
    "cast128-cbc",
] as const satisfies readonly CipherAlgorithm[];

const secureHmacs = [
    "hmac-sha2-256-etm@openssh.com",
    "hmac-sha2-512-etm@openssh.com",
    "hmac-sha1-etm@openssh.com",
    "hmac-sha2-256",
    "hmac-sha2-512",
    "hmac-sha1",
] as const satisfies readonly MacAlgorithm[];

const legacyHmacs = [
    "hmac-md5",
    "hmac-sha2-256-96",
    "hmac-sha2-512-96",
    "hmac-ripemd160",
    "hmac-sha1-96",
    "hmac-md5-96",
] as const satisfies readonly MacAlgorithm[];

const secureKexAlgorithms = [
    "curve25519-sha256",
    "curve25519-sha256@libssh.org",
    "ecdh-sha2-nistp256",
    "ecdh-sha2-nistp384",
    "ecdh-sha2-nistp521",
    "diffie-hellman-group-exchange-sha256",
    "diffie-hellman-group14-sha256",
] as const satisfies readonly KexAlgorithm[];

const legacyKexAlgorithms = [
    "diffie-hellman-group-exchange-sha1",
    "diffie-hellman-group14-sha1",
    "diffie-hellman-group1-sha1",
] as const satisfies readonly KexAlgorithm[];

const secureServerHostKey = [
    "ssh-ed25519",
    "ecdsa-sha2-nistp256",
    "ecdsa-sha2-nistp384",
    "ecdsa-sha2-nistp521",
    "rsa-sha2-512",
    "rsa-sha2-256",
    "ssh-rsa",
] as const satisfies readonly ServerHostKeyAlgorithm[];

const legacyServerHostKey = [
    "ssh-dss",
] as const satisfies readonly ServerHostKeyAlgorithm[];

export const algorithms = {
    secureCiphers,
    legacyCiphers,
    secureHmacs,
    legacyHmacs,
    secureKexAlgorithms,
    legacyKexAlgorithms,
    secureServerHostKey,
    legacyServerHostKey,
};