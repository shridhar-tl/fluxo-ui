import zlib from 'zlib';

export interface CompressionSettings {
    gzip: boolean;
    brotli: boolean;
}

export interface CompressedSizes {
    gzip: number;
    brotli: number;
}

const toBuffer = (content: string | Uint8Array): Buffer =>
    typeof content === 'string' ? Buffer.from(content, 'utf-8') : Buffer.from(content.buffer, content.byteOffset, content.byteLength);

export const byteLength = (content: string | Uint8Array): number =>
    typeof content === 'string' ? Buffer.byteLength(content, 'utf-8') : content.byteLength;

const compress = (buffer: Buffer, settings: CompressionSettings, accurate: boolean): CompressedSizes => {
    if (buffer.byteLength === 0) return { gzip: 0, brotli: 0 };
    const gzip = settings.gzip ? zlib.gzipSync(buffer, { level: accurate ? 9 : 6 }).byteLength : 0;
    const brotli = settings.brotli
        ? zlib.brotliCompressSync(buffer, {
              params: {
                  [zlib.constants.BROTLI_PARAM_QUALITY]: accurate ? 11 : 5,
                  [zlib.constants.BROTLI_PARAM_SIZE_HINT]: buffer.byteLength,
              },
          }).byteLength
        : 0;
    return { gzip, brotli };
};

export const compressExact = (content: string | Uint8Array, settings: CompressionSettings): CompressedSizes =>
    compress(toBuffer(content), settings, true);

export const compressEstimate = (content: string | Uint8Array, settings: CompressionSettings): CompressedSizes =>
    compress(toBuffer(content), settings, false);
