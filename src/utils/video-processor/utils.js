import { promisify } from 'util';
import { execFile, spawn } from 'child_process';
import { jobSignal } from '../media-file.js';
import { ValidationError } from '../errors.js';

const execAsync = promisify(execFile);

// Untrusted input: without this, ffmpeg sniffs a text file as a concat/hls playlist and opens what it names.
const INPUT_FORMATS =
  'mov,matroska,avi,flv,mpegts,gif,apng,image2,png_pipe,jpeg_pipe,webp_pipe,bmp_pipe,gif_pipe,mp3,ogg,wav,flac';
export const FFMPEG_INPUT_GUARD = [
  '-protocol_whitelist',
  'file',
  '-format_whitelist',
  INPUT_FORMATS,
];
// Only for a link the SSRF guard already passed; the container's egress fence covers its redirects.
export const FFMPEG_URL_INPUT_GUARD = [
  '-protocol_whitelist',
  'http,https,tls,tcp',
  '-format_whitelist',
  INPUT_FORMATS,
];

// Measured best size for quality on real clips; error diffusion only redraws each frame's changed rectangle.
export const GIF_PALETTEGEN = 'palettegen=max_colors=256:reserve_transparent=0:stats_mode=diff';
export const GIF_PALETTEUSE = 'paletteuse=dither=floyd_steinberg:diff_mode=rectangle';

// A real encode (ffmpeg, gifsicle, convert) takes a couple of minutes; a longer run is stalled.
export const FFMPEG_TIMEOUT_MS = 300000;

export function runFfmpeg(args, { signal } = {}) {
  const timeout = AbortSignal.timeout(FFMPEG_TIMEOUT_MS);
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', args, {
      signal: jobSignal(signal ? AbortSignal.any([timeout, signal]) : timeout),
      killSignal: 'SIGKILL',
      stdio: ['ignore', 'ignore', 'pipe'],
    });
    let stderr = '';
    child.stderr.on('data', d => {
      stderr = (stderr + d).slice(-65536);
    });
    child.on('error', error =>
      reject(
        timeout.aborted
          ? Object.assign(
              new Error(`ffmpeg timed out after ${FFMPEG_TIMEOUT_MS / 1000}s`, { cause: error }),
              { code: 'ETIMEDOUT' }
            )
          : error
      )
    );
    child.on('close', code => {
      if (code === 0) return resolve();
      const lastLine = stderr.trim().split('\n').pop();
      reject(Object.assign(new Error(`ffmpeg exited with code ${code}: ${lastLine}`), { stderr }));
    });
  });
}

export const MAX_GIF_WIDTH = 4096;

export function validateNumericParameter(value, name, min = 0, max = Infinity, allowNull = false) {
  if (value === null || value === undefined) {
    if (allowNull) return null;
    throw new Error(`${name} cannot be null or undefined`);
  }

  const num = Number(value);

  if (isNaN(num) || !isFinite(num)) {
    throw new ValidationError(`${name} must be a valid number`);
  }

  if (num < min) {
    throw new ValidationError(`${name} must be at least ${min}`);
  }

  if (num > max) {
    throw new ValidationError(`${name} must be at most ${max}`);
  }

  return num;
}

// Detect an animated WebP from its header bytes
export function isAnimatedWebp(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 21) return false;
  if (buffer.toString('ascii', 0, 4) !== 'RIFF') return false;
  if (buffer.toString('ascii', 8, 12) !== 'WEBP') return false;
  if (buffer.toString('ascii', 12, 16) !== 'VP8X') return false;
  return (buffer[20] & 0x02) !== 0;
}

let ffmpegCheck;
export function checkFFmpegInstalled() {
  ffmpegCheck ??= execAsync('ffmpeg', ['-version']).then(
    () => true,
    () => false
  );
  return ffmpegCheck;
}

// matrix_coefficients=3 fails at buffersrc, before setparams can act, so fix the bitstream.
const METADATA_BSF_BY_CODEC = {
  h264: 'h264_metadata',
  hevc: 'hevc_metadata',
  av1: 'av1_metadata',
  vp9: 'vp9_metadata',
  mpeg2video: 'mpeg2_metadata',
};

export function colorspaceRepairInputOptions(metadata) {
  const video = metadata?.streams?.find(s => s.codec_type === 'video');
  if (video?.color_space !== 'reserved') return [];

  const bsf = METADATA_BSF_BY_CODEC[video.codec_name];
  // No metadata bsf for this codec: leave it alone rather than guess. It fails as it does today.
  return bsf ? ['-bsf:v', `${bsf}=matrix_coefficients=2`] : [];
}
