// pdfjs-dist menyediakan deklarasi pada entry point paketnya, tetapi tidak pada
// subpath CommonJS `build/pdf` yang dipakai bundler browser.
declare module 'pdfjs-dist/build/pdf' {
  export * from 'pdfjs-dist';
}
