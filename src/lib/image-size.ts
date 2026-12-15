import fs from 'node:fs';

export interface ImageSize {
  w: number;
  h: number;
}

/**
 * 读图片的固有尺寸（像素）。只解析文件头，不解码像素。
 *
 * 需要它是因为旋转 90°/270° 之后，排版上占的宽高和图片原本的宽高是互换的，
 * 必须先知道原本的比例，才能在没有写 width/height 的时候给出合理的默认尺寸。
 *
 * 支持 PNG / GIF / JPEG / WebP / SVG（SVG 读 viewBox，或 width/height 属性）。
 */
export function readImageSize(file: string): ImageSize {
  const buf = fs.readFileSync(file);
  const ext = file.toLowerCase().split('.').pop();

  // PNG：IHDR 里的宽高，大端
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }

  // GIF：逻辑屏幕宽高，小端
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'GIF') {
    return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
  }

  // JPEG：顺着 marker 扫到 SOFn
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        i += 2;
        continue;
      }
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      }
      const len = buf.readUInt16BE(i + 2);
      if (len < 2) break;
      i += 2 + len;
    }
  }

  // WebP：RIFF....WEBP，三种子格式
  if (buf.length > 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const kind = buf.toString('ascii', 12, 16);
    if (kind === 'VP8 ') {
      return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    }
    if (kind === 'VP8L') {
      const b = buf.readUInt32LE(21);
      return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
    }
    if (kind === 'VP8X') {
      const w = (buf[24] | (buf[25] << 8) | (buf[26] << 16)) + 1;
      const h = (buf[27] | (buf[28] << 8) | (buf[29] << 16)) + 1;
      return { w, h };
    }
  }

  // SVG：优先 width/height 属性，没有就退回 viewBox
  if (ext === 'svg') {
    const text = buf.toString('utf8');
    const w = /\bwidth\s*=\s*["']\s*([\d.]+)\s*(?:px)?\s*["']/i.exec(text);
    const h = /\bheight\s*=\s*["']\s*([\d.]+)\s*(?:px)?\s*["']/i.exec(text);
    if (w && h) return { w: Number(w[1]), h: Number(h[1]) };
    const vb = /\bviewBox\s*=\s*["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i.exec(text);
    if (vb) return { w: Number(vb[1]), h: Number(vb[2]) };
  }

  throw new Error(`读不出图片尺寸（不支持的文件头，或文件损坏）：${file}`);
}
