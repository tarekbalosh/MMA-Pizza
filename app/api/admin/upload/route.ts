import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { getAdminSession } from '@/lib/adminAuth';
import {
  MAX_UPLOAD_BYTES,
  detectImageMagic,
  sanitizeImageSlug
} from '@/lib/menuValidation';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Expected multipart/form-data upload.' }, { status: 400 });
  }

  const file = form.get('file');
  const slugHint = typeof form.get('slug') === 'string' ? String(form.get('slug')) : '';

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Missing image file.' }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        error: `Image must be between 1 byte and ${(MAX_UPLOAD_BYTES / (1024 * 1024)).toFixed(1)} MB.`
      },
      { status: 413 }
    );
  }

  const rawBuf = Buffer.from(await file.arrayBuffer());
  const format = detectImageMagic(rawBuf);
  if (!format) {
    return NextResponse.json(
      { error: 'Unsupported file type. Please upload a valid JPG, PNG, or WebP image.' },
      { status: 400 }
    );
  }

  try {
    // Resize & compress to consistent 800x600 WebP matching MMA Pizza's menu cards
    const optimized = await sharp(rawBuf)
      .rotate()
      .resize(800, 600, { fit: 'cover', position: 'centre' })
      .webp({ quality: 82 })
      .toBuffer();

    const baseSlug = sanitizeImageSlug(slugHint || file.name);
    const uniqueSuffix = Date.now().toString(36).slice(-5);
    const publicPath = `/images/menu/${baseSlug}-${uniqueSuffix}.webp`;
    const base64 = optimized.toString('base64');

    return NextResponse.json({
      ok: true,
      publicPath,
      base64,
      previewDataUrl: `data:image/webp;base64,${base64}`,
      byteSize: optimized.length,
      width: 800,
      height: 600
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to process image.' },
      { status: 400 }
    );
  }
}
