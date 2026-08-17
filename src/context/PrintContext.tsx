import React, { createContext, useContext, useState } from 'react';
import { DocumentType, printDocument } from '../lib/printService.ts';
import { PrintDocumentModal } from '../components/print/PrintDocumentModal.tsx';
import { api } from '../lib/api.ts';

interface PrintRequest {
  documentType: DocumentType;
  data: any;
  title?: string;
  autoPrint?: boolean;
}

interface PrintContextType {
  print: (documentType: DocumentType, data: any, title?: string) => Promise<boolean>;
  openPreview: (documentType: DocumentType, data: any, title?: string) => void;
  closePreview: () => void;
}

const PrintContext = createContext<PrintContextType | undefined>(undefined);

export const PrintProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePrint, setActivePrint] = useState<PrintRequest | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const print = async (documentType: DocumentType, data: any, title?: string): Promise<boolean> => {
    try {
      const settings = await api.getSettings().catch(() => undefined);
      // Direct print via our isolated iframe engine
      return await printDocument(documentType, data, settings);
    } catch (err) {
      console.error('Print request failed, opening preview modal instead', err);
      openPreview(documentType, data, title);
      return false;
    }
  };

  const openPreview = (documentType: DocumentType, data: any, title?: string) => {
    setActivePrint({
      documentType,
      data,
      title,
      autoPrint: false
    });
    setIsPreviewOpen(true);
  };

  const closePreview = () => {
    setIsPreviewOpen(false);
    setActivePrint(null);
  };

  return (
    <PrintContext.Provider value={{ print, openPreview, closePreview }}>
      {children}

      {/* Global Print Preview Modal */}
      {activePrint && (
        <PrintDocumentModal
          isOpen={isPreviewOpen}
          onClose={closePreview}
          documentType={activePrint.documentType}
          data={activePrint.data}
          title={activePrint.title}
          autoPrint={activePrint.autoPrint}
        />
      )}
    </PrintContext.Provider>
  );
};

export const usePrint = (): PrintContextType => {
  const context = useContext(PrintContext);
  if (!context) {
    throw new Error('usePrint must be used within a PrintProvider');
  }
  return context;
};
