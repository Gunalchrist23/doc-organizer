
import { useEffect, useState } from "react";
import { ArrowLeft, Download, Trash2, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { Layout } from "../components/Layout";

interface Document {
  id: string;
  document_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number;
  created_at: string;
}

interface DocumentDetailProps {
  documentId: string;
}

export function DocumentDetail({ documentId }: DocumentDetailProps) {

  const [document, setDocument] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDocument();
  }, [documentId]);

  async function loadDocument() {

    try {

      const { data, error } = await supabase
        .from("documents")
        .select("*")
        .eq("id", documentId)
        .maybeSingle();

      if (error) {
        console.error("Supabase error:", error);
      }

      if (data) {
        setDocument(data);
      }

    } catch (err) {
      console.error("Load error:", err);
    }

    setLoading(false);
  }

  function handleDownload() {
    if (!document) return;
    window.open(document.file_url, "_blank");
  }

  async function handleDelete() {

    if (!document) return;

    if (!confirm("Delete this document?")) return;

    try {

      const path = document.file_url.split("/documents/")[1];

      if (path) {
        await supabase.storage
          .from("documents")
          .remove([path]);
      }

      await supabase
        .from("documents")
        .delete()
        .eq("id", document.id);

      window.dispatchEvent(
        new CustomEvent("navigate", { detail: "dashboard" })
      );

    } catch (err) {
      console.error(err);
    }
  }

  if (loading) {
    return (
      <Layout currentPage="dashboard">
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-blue-600"/>
        </div>
      </Layout>
    );
  }

  if (!document) {
    return (
      <Layout currentPage="dashboard">
        <div className="text-center py-20">
          Document not found
        </div>
      </Layout>
    );
  }

  return (
    <Layout currentPage="dashboard">

      <div className="max-w-5xl mx-auto">

        <button
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent("navigate", { detail: "dashboard" })
            )
          }
          className="flex items-center gap-2 mb-6"
        >
          <ArrowLeft className="w-5 h-5"/>
          Back
        </button>

        <div className="bg-white p-6 rounded-xl border">

          <div className="flex justify-between mb-4">

            <h2 className="text-lg font-semibold">
              Document Preview
            </h2>

            <button
              onClick={handleDownload}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded"
            >
              <Download className="w-4 h-4"/>
              Download
            </button>

          </div>

          <div className="bg-gray-100 rounded-lg overflow-hidden">

            {document.file_type?.startsWith("image/") ? (

              <img
                src={document.file_url}
                alt={document.document_name}
                className="w-full"
              />

            ) : (

              <iframe
                src={document.file_url}
                title="preview"
                className="w-full h-[600px]"
              />

            )}

          </div>

          <div className="mt-6">

            <p><b>Name:</b> {document.document_name}</p>

            <p className="mt-2">
              <b>Uploaded:</b>{" "}
              {new Date(document.created_at).toLocaleDateString()}
            </p>

            <button
              onClick={handleDelete}
              className="mt-6 w-full bg-red-100 text-red-600 py-2 rounded flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4"/>
              Delete Document
            </button>

          </div>

        </div>

      </div>

    </Layout>
  );
}

