import React, { useState } from "react";
import { Check, CheckCircle, ExternalLink, FileCheck, FileText, Loader2, ShieldCheck, X } from "lucide-react";
import { imgBaseUrl } from "../../../../../config";
import { useGetVendorProfileQuery, useGetKycDocumentsByUserQuery, useUpdateKycDocumentMutation } from "../../../../redux/features/vendor_api";
import { toast } from "react-toastify";

const getFileUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const base = String(imgBaseUrl || "https://apidropship.resellerbrain.com/storage/app/public").replace(/\/+$/, "");
  const cleanPath = String(path)
    .replace(/^\/+/, "")
    .replace(/^storage\/app\/public\//, "")
    .replace(/^app\/public\//, "");
  return `${base}/${cleanPath}`;
};

const STATUS_STYLES = {
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  submitted: "border-blue-200 bg-blue-50 text-blue-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
};

const VendorKyc = ({ vendorId }) => {
  const [approvingDocument, setApprovingDocument] = useState(null);
  const [approvalNote, setApprovalNote] = useState("");
  const { data: vendorResponse, isLoading: vendorLoading, isError: vendorError } =
    useGetVendorProfileQuery(vendorId, { skip: !vendorId });
  const vendor = vendorResponse?.data?.data || vendorResponse?.data || null;
  const userId = vendor?.user_id || vendor?.user?.id;
  const {
    data: kycResponse,
    isLoading: kycLoading,
    isError: kycError,
    refetch: refetchKyc,
  } = useGetKycDocumentsByUserQuery(userId, { skip: !userId });
  const [updateKycDocument, { isLoading: isApproving }] = useUpdateKycDocumentMutation();

  const documentsPayload = kycResponse?.data?.data || kycResponse?.data || kycResponse || [];
  const documents = Array.isArray(documentsPayload) ? documentsPayload : [];

  const handleApprove = async () => {
    if (!approvingDocument) return;
    try {
      await updateKycDocument({
        id: approvingDocument.id,
        status: "approved",
        note: approvalNote.trim() || undefined,
      }).unwrap();
      toast.success("ডকুমেন্ট সফলভাবে অনুমোদিত হয়েছে।");
      setApprovingDocument(null);
      setApprovalNote("");
      refetchKyc();
    } catch (error) {
      toast.error(error?.data?.message || "ডকুমেন্ট অনুমোদন করা যায়নি।");
    }
  };

  if (vendorLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
        <Loader2 className="h-5 w-5 animate-spin" /> KYC তথ্য লোড হচ্ছে...
      </div>
    );
  }

  if (vendorError || !vendor) {
    return <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700">ভেন্ডরের তথ্য লোড করা যায়নি।</div>;
  }

  if (!userId) {
    return <div className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">ভেন্ডরের সাথে কোনো ইউজার অ্যাকাউন্ট সংযুক্ত নেই, তাই KYC খুঁজে পাওয়া যায়নি।</div>;
  }

  if (kycLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
        <Loader2 className="h-5 w-5 animate-spin" /> KYC ডকুমেন্ট লোড হচ্ছে...
      </div>
    );
  }

  if (kycError) {
    return <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700">এই ভেন্ডরের KYC ডকুমেন্ট লোড করা যায়নি।</div>;
  }

  return (
    <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-4">
        <div>
          <h2 className="font-semibold text-gray-900">ভেন্ডর KYC ডকুমেন্ট</h2>
          <p className="mt-1 text-xs text-gray-500">
            {vendor.shop_name || "Vendor"} · User ID #{userId}
          </p>
        </div>
        <span className="text-xs text-gray-500">{documents.length}টি ডকুমেন্ট</span>
      </header>

      {documents.length === 0 ? (
        <div className="px-4 py-14 text-center">
          <ShieldCheck className="mx-auto mb-2 h-9 w-9 text-gray-300" />
          <p className="text-sm font-medium text-gray-700">কোনো KYC ডকুমেন্ট জমা দেওয়া হয়নি</p>
          <p className="mt-1 text-xs text-gray-500">এই ভেন্ডরের নামে কোনো KYC submission পাওয়া যায়নি।</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {documents.map((document) => {
            const fileUrl = getFileUrl(document.document_file_path);
            const isPdf = String(document.document_file_path || "").toLowerCase().split("?")[0].endsWith(".pdf");
            const status = String(document.status || "unknown").toLowerCase();

            return (
              <article key={document.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border border-gray-200 bg-gray-50">
                  {fileUrl ? (
                    isPdf ? (
                      <FileText className="h-8 w-8 text-red-500" />
                    ) : (
                      <img src={fileUrl} alt={document.document_name || document.type || "KYC document"} className="h-full w-full object-cover" />
                    )
                  ) : (
                    <FileCheck className="h-7 w-7 text-gray-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {document.document_name || String(document.type || "KYC document").replaceAll("_", " ")}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">টাইপ: {document.type || "—"}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    জমা: {document.created_at ? new Date(document.created_at).toLocaleDateString("bn-BD", { year: "numeric", month: "short", day: "numeric" }) : "—"}
                  </p>
                  {document.note && <p className="mt-2 text-xs leading-5 text-gray-600">নোট: {document.note}</p>}
                </div>

                <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                  <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_STYLES[status] || "border-gray-200 bg-gray-50 text-gray-600"}`}>
                    {status}
                  </span>
                  {fileUrl && (
                    <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline">
                      ডকুমেন্ট দেখুন <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {status !== "approved" && (
                    <button
                      type="button"
                      onClick={() => {
                        setApprovingDocument(document);
                        setApprovalNote("");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      <CheckCircle className="h-3.5 w-3.5" /> অনুমোদন করুন
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {approvingDocument && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 bg-blue-50/60 px-5 py-4">
              <div className="flex items-center gap-2 text-blue-800">
                <CheckCircle className="h-5 w-5 text-blue-600" />
                <h3 className="text-sm font-bold">ডকুমেন্ট অনুমোদন করুন (Approve KYC)</h3>
              </div>
              <button
                type="button"
                onClick={() => setApprovingDocument(null)}
                disabled={isApproving}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50"
                aria-label="মডাল বন্ধ করুন"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <div className="space-y-1 rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600">
                <p><span className="text-gray-400">ডকুমেন্ট:</span> <strong>{approvingDocument.document_name || approvingDocument.type}</strong></p>
                <p><span className="text-gray-400">ভেন্ডর:</span> <strong>{vendor.shop_name || vendor.user?.name || `Vendor #${vendorId}`}</strong></p>
              </div>
              <div>
                <label htmlFor="vendor-kyc-approval-note" className="mb-1.5 block text-xs font-bold text-gray-700">
                  অনুমোদন সংক্রান্ত নোট (ঐচ্ছিক)
                </label>
                <input
                  id="vendor-kyc-approval-note"
                  type="text"
                  value={approvalNote}
                  onChange={(event) => setApprovalNote(event.target.value)}
                  placeholder="যেমন: Document verified and validated."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setApprovingDocument(null)}
                  disabled={isApproving}
                  className="rounded-lg border border-gray-300 bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
                >
                  ফিরে যান
                </button>
                <button
                  type="button"
                  onClick={handleApprove}
                  disabled={isApproving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isApproving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  কনফার্ম অনুমোদন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default VendorKyc;
