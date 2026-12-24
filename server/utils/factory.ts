function toBase64(bytes: Uint8Array) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);

  return btoa(bin);
}

function fromBase64(s: string) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}

export default {
  json: {
    stringify(value: unknown): string {
      return JSON.stringify(value, (_k, v) => {
        if (v instanceof Uint8Array) return { __u8: toBase64(v) };
        if (typeof v === 'bigint') return { __big: v.toString() };
        return v;
      });
    },
    parse<T = unknown>(text: string): T {
      return JSON.parse(text, (_k, v) => {
        if (v && typeof v === 'object') {
          if ('__u8' in v) return fromBase64(v.__u8);
          if ('__big' in v) return BigInt(v.__big);
        }
        return v;
      });
    }
  },

  base64: {
    encode(stringToEncode: string) {
      return btoa(stringToEncode);
    },
    decode(stringToDecode: string) {
      return atob(stringToDecode);
    }
  }
};
