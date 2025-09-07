"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface PDFFile {
  name: string;
  id: string;
  created_at: string;
  size: number;
  publicUrl: string;
}

export function PDFManager() {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  // Fetch PDFs from DNREC bucket
  const fetchPDFs = useCallback(async () => {
    try {
      const { data, error } = await supabase.storage
        .from('DNREC')
        .list('', {
          limit: 100,
          offset: 0,
        });

      if (error) throw error;

      const pdfFiles = data
        .filter(file => file.name.endsWith('.pdf'))
        .map(file => ({
          name: file.name,
          id: file.id,
          created_at: file.created_at,
          size: file.metadata?.size || 0,
          publicUrl: supabase.storage.from('DNREC').getPublicUrl(file.name).data.publicUrl
        }));

      setFiles(pdfFiles);
    } catch (error) {
      console.error('Error fetching PDFs:', error);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // Upload PDF to bucket
  const uploadPDF = async (file: File) => {
    setUploading(true);
    try {
      const { error } = await supabase.storage
        .from('DNREC')
        .upload(file.name, file);

      if (error) throw error;
      
      await fetchPDFs(); // Refresh the list
    } catch (error) {
      console.error('Error uploading PDF:', error);
    } finally {
      setUploading(false);
    }
  };

  // Delete PDF from bucket
  const deletePDF = async (fileName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${fileName}"? This action cannot be undone.`
    );
    
    if (!confirmed) return;
    
    try {
      const { error } = await supabase.storage
        .from('DNREC')
        .remove([fileName]);

      if (error) throw error;
      
      await fetchPDFs(); // Refresh the list
    } catch (error) {
      console.error('Error deleting PDF:', error);
    }
  };

  // Download PDF
  const downloadPDF = async (fileName: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('DNREC')
        .download(fileName);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
    }
  };

  useEffect(() => {
    fetchPDFs();
  }, [fetchPDFs]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      uploadPDF(file);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return <div>Loading PDFs...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Upload PDF</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            type="file"
            accept=".pdf"
            onChange={handleFileUpload}
            disabled={uploading}
            className="mb-4"
          />
          {uploading && <p className="text-sm text-gray-600">Uploading...</p>}
        </CardContent>
      </Card>

      {/* PDF List */}
      <Card>
        <CardHeader>
          <CardTitle>PDF Documents ({files.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {files.length === 0 ? (
            <p className="text-gray-600">No PDFs found in the DNREC bucket.</p>
          ) : (
            <div className="space-y-3">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex-1">
                    <h4 className="font-medium">{file.name}</h4>
                    <p className="text-sm text-gray-600">
                      {formatFileSize(file.size)} • {new Date(file.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadPDF(file.name)}
                    >
                      Download
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(file.publicUrl, '_blank')}
                    >
                      View
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deletePDF(file.name)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}