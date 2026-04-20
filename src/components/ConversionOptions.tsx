import { FileText, Image, Table } from 'lucide-react';

export type ConversionFormat = 'docx' | 'pptx' | 'xlsx';

interface ConversionOptionsProps {
  selectedFormat: ConversionFormat;
  onFormatChange: (format: ConversionFormat) => void;
}

export function ConversionOptions({ selectedFormat, onFormatChange }: ConversionOptionsProps) {
  const formats = [
    { id: 'docx', label: 'Word', icon: FileText },
    { id: 'pptx', label: 'PowerPoint', icon: Image },
    { id: 'xlsx', label: 'Excel', icon: Table },
  ] as const;

  return (
    <div className="flex gap-4 flex-wrap justify-center">
      {formats.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onFormatChange(id)}
          className={`
            flex items-center gap-2 px-6 py-3 rounded-lg transition-all
            ${selectedFormat === id
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
            }
          `}
        >
          <Icon className="w-5 h-5" />
          <span className="font-medium">{label}</span>
        </button>
      ))}
    </div>
  );
}