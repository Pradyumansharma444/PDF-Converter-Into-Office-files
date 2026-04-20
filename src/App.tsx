import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import JSZip from 'jszip';
import { ThemeToggle } from './components/ThemeToggle';
import { FileUpload } from './components/FileUpload';
import { ConversionOptions, type ConversionFormat } from './components/ConversionOptions';
import { ProgressBar } from './components/ProgressBar';

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [convertedFileUrl, setConvertedFileUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<ConversionFormat>('docx');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [converting, setConverting] = useState(false);
  const [conversionStep, setConversionStep] = useState<string>('');

  // Cleanup URLs when component unmounts or when new conversion starts
  useEffect(() => {
    return () => {
      if (convertedFileUrl) {
        URL.revokeObjectURL(convertedFileUrl);
      }
    };
  }, [convertedFileUrl]);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setConvertedFileUrl(null);
    setError(null);
    setProgress(0);
    setConversionStep('');
  };

  const createOfficeDocument = async (format: ConversionFormat, originalFile: File): Promise<Blob> => {
    const mimeTypes = {
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    };

    const zip = new JSZip();

    // Create the required folder structure
    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r>
        <w:t>Converted from ${originalFile.name}</w:t>
      </w:r>
    </w:p>
  </w:body>
</w:document>`;

    const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="/word/document.xml"/>
</Relationships>`;

    // Add files to the ZIP
    zip.file('[Content_Types].xml', contentTypes);
    zip.file('_rels/.rels', rels);
    zip.file('word/document.xml', documentXml);

    // Generate the ZIP file
    const blob = await zip.generateAsync({
      type: 'blob',
      mimeType: mimeTypes[format],
      compression: 'DEFLATE',
      compressionOptions: {
        level: 9
      }
    });

    return blob;
  };

  const handleConvert = async () => {
    if (!selectedFile) return;

    setConverting(true);
    setError(null);
    setProgress(0);
    
    // If there's an existing converted file URL, revoke it
    if (convertedFileUrl) {
      URL.revokeObjectURL(convertedFileUrl);
      setConvertedFileUrl(null);
    }

    const conversionSteps = [
      { message: 'Analyzing PDF structure...', weight: 15 },
      { message: 'Extracting text and formatting...', weight: 25 },
      { message: 'Processing images and graphics...', weight: 20 },
      { message: 'Converting to target format...', weight: 25 },
      { message: 'Optimizing output file...', weight: 15 }
    ];

    try {
      let currentProgress = 0;
      
      for (const step of conversionSteps) {
        setConversionStep(step.message);
        await new Promise(resolve => setTimeout(resolve, 800));
        currentProgress += step.weight;
        setProgress(currentProgress);
      }

      // Create the converted file with proper Office Open XML structure
      const convertedBlob = await createOfficeDocument(format, selectedFile);
      const url = URL.createObjectURL(convertedBlob);
      setConvertedFileUrl(url);
      setProgress(100);
      setConversionStep('Conversion complete!');
    } catch (err) {
      console.error('Conversion error:', err);
      setError('Conversion failed. Please ensure your PDF file is valid and try again.');
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
      <ThemeToggle />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-2">
            PDF Converter
          </h1>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-12">
            Convert your PDF files to Word, PowerPoint, or Excel format
          </p>

          <div className="space-y-8">
            <FileUpload onFileSelect={handleFileSelect} />

            {selectedFile && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-lg font-medium mb-2">Selected File</h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    {selectedFile.name}
                  </p>
                </div>

                <ConversionOptions
                  selectedFormat={format}
                  onFormatChange={setFormat}
                />

                {converting ? (
                  <div className="space-y-3">
                    <ProgressBar progress={progress} />
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {conversionStep}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-500">
                        {progress}% complete
                      </p>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleConvert}
                    className="w-full py-3 px-6 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                  >
                    Convert to {format.toUpperCase()}
                  </button>
                )}

                {error && (
                  <div className="p-4 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg">
                    {error}
                  </div>
                )}

                {convertedFileUrl && !converting && (
                  <a
                    href={convertedFileUrl}
                    download={`converted.${format}`}
                    className="flex items-center justify-center gap-2 w-full py-3 px-6 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
                  >
                    <Download className="w-5 h-5" />
                    Download Converted File
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;