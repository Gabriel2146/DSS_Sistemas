const crypto = require('crypto-js');

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_KEY) {
  throw new Error('ENCRYPTION_KEY no está definida en las variables de entorno');
}

function encrypt(text) {
  if (!text) return null;
  const iv = crypto.lib.WordArray.random(16);
  const encrypted = crypto.AES.encrypt(text, ENCRYPTION_KEY, {
    iv: iv,
    mode: crypto.mode.CBC,
    padding: crypto.pad.Pkcs7
  });
  return iv.toString() + ':' + encrypted.toString();
}

function decrypt(encryptedText) {
  if (!encryptedText) return null;
  const parts = encryptedText.split(':');
  if (parts.length !== 2) return null;
  const iv = crypto.enc.Hex.parse(parts[0]);
  const encrypted = parts[1];
  const decrypted = crypto.AES.decrypt(encrypted, ENCRYPTION_KEY, {
    iv: iv,
    mode: crypto.mode.CBC,
    padding: crypto.pad.Pkcs7
  });
  return decrypted.toString(crypto.enc.Utf8);
}

function encryptShared(text) {
  const SHARED_KEY = process.env.SHARED_ENCRYPTION_KEY;
  if (!SHARED_KEY) {
    throw new Error('SHARED_ENCRYPTION_KEY no está definida');
  }
  if (!text) return null;
  const iv = crypto.lib.WordArray.random(16);
  const encrypted = crypto.AES.encrypt(text, SHARED_KEY, {
    iv: iv,
    mode: crypto.mode.CBC,
    padding: crypto.pad.Pkcs7
  });
  return iv.toString() + ':' + encrypted.toString();
}

function decryptShared(encryptedText) {
  const SHARED_KEY = process.env.SHARED_ENCRYPTION_KEY;
  if (!SHARED_KEY) {
    throw new Error('SHARED_ENCRYPTION_KEY no está definida');
  }
  if (!encryptedText) return null;
  const parts = encryptedText.split(':');
  if (parts.length !== 2) return null;
  const iv = crypto.enc.Hex.parse(parts[0]);
  const encrypted = parts[1];
  const decrypted = crypto.AES.decrypt(encrypted, SHARED_KEY, {
    iv: iv,
    mode: crypto.mode.CBC,
    padding: crypto.pad.Pkcs7
  });
  return decrypted.toString(crypto.enc.Utf8);
}

module.exports = {
  encrypt,
  decrypt,
  encryptShared,
  decryptShared
};
