// Client-side document extraction for PDF, DOCX, PPTX, and TXT.
// Runs 100% locally in the student's browser so raw binary files never need to be stored on our server.

export interface ParsedDocument {
  fileName: string;
  fileType: 'pdf' | 'docx' | 'pptx' | 'txt';
  text: string;
  pagesOrSlides?: number;
  charCount: number;
}

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

async function parsePdf(file: File): Promise<{ text: string; count: number }> {
  const pdfjs = await import('pdfjs-dist');
  // Use bundled worker via URL resolved by Vite, fallback safely if unavailable
  try {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString();
  } catch {
    pdfjs.GlobalWorkerOptions.workerSrc = '';
  }

  const buffer = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= doc.numPages; i += 1) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const lines = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (lines) {
      pages.push(`[Page ${i}]\n${lines}`);
    }
  }

  return { text: pages.join('\n\n'), count: doc.numPages };
}

async function parseDocx(file: File): Promise<{ text: string; count?: number }> {
  const mammoth = await import('mammoth');
  const buffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  return { text: (result.value || '').replace(/\r\n/g, '\n').trim() };
}

async function parsePptx(file: File): Promise<{ text: string; count: number }> {
  const JSZip = (await import('jszip')).default;
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);

  const slideFiles = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a, b) => {
      const numA = Number.parseInt(a.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
      const numB = Number.parseInt(b.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
      return numA - numB;
    });

  const slides: string[] = [];
  for (let i = 0; i < slideFiles.length; i += 1) {
    const xml = await zip.files[slideFiles[i]].async('text');
    const textMatches = xml.match(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g) || [];
    const slideText = textMatches
      .map((tag) => decodeXmlEntities(tag.replace(/<[^>]+>/g, '')))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (slideText) {
      slides.push(`[Slide ${i + 1}]\n${slideText}`);
    }
  }

  return { text: slides.join('\n\n'), count: slideFiles.length };
}

export async function parseUploadedDocument(file: File): Promise<ParsedDocument> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('File exceeds the 15 MB limit. Please upload a smaller document or paste text directly.');
  }

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (ext === 'pdf') {
    const { text, count } = await parsePdf(file);
    if (!text.trim()) {
      throw new Error('No extractable text found in this PDF. It may be scanned images — paste the text directly instead.');
    }
    return { fileName: file.name, fileType: 'pdf', text, pagesOrSlides: count, charCount: text.length };
  }

  if (ext === 'docx') {
    const { text } = await parseDocx(file);
    if (!text.trim()) throw new Error('This DOCX file appears to be empty.');
    return { fileName: file.name, fileType: 'docx', text, charCount: text.length };
  }

  if (ext === 'pptx') {
    const { text, count } = await parsePptx(file);
    if (!text.trim()) throw new Error('No extractable text found in this PPTX presentation.');
    return { fileName: file.name, fileType: 'pptx', text, pagesOrSlides: count, charCount: text.length };
  }

  if (ext === 'txt' || ext === 'md') {
    const text = (await file.text()).replace(/\r\n/g, '\n').trim();
    if (!text) throw new Error('This text file is empty.');
    return { fileName: file.name, fileType: 'txt', text, charCount: text.length };
  }

  throw new Error('Unsupported file type. Please upload a PDF, DOCX, PPTX, TXT, or MD file.');
}
