const crypto = require('crypto-js');

// Función para encriptar datos
const encryptData = (data, key) => {
  const iv = crypto.lib.WordArray.random(16);
  const encrypted = crypto.AES.encrypt(JSON.stringify(data), key, {
    iv: iv,
    mode: crypto.mode.CBC,
    padding: crypto.pad.Pkcs7
  });
  return iv.toString() + ':' + encrypted.toString();
};

// Función para desencriptar datos
const decryptData = (encryptedData, key) => {
  const parts = encryptedData.split(':');
  const iv = crypto.enc.Hex.parse(parts[0]);
  const encrypted = parts[1];
  const decrypted = crypto.AES.decrypt(encrypted, key, {
    iv: iv,
    mode: crypto.mode.CBC,
    padding: crypto.pad.Pkcs7
  });
  return JSON.parse(decrypted.toString(crypto.enc.Utf8));
};

module.exports = {
  encryptData,
  decryptData
};
