// components/STIDocumentUpload.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Upload, X, FileText, Check, Shield } from "lucide-react";
import Image from "next/image";

interface STIDocument {
    url: string;
    name: string;
    date: string;
}

export default function STIDocumentUpload({
                                              documents,
                                              onUpload,
                                              onDelete,
                                          }: {
    documents: STIDocument[];
    onUpload: (url: string, name: string) => Promise<void>;
    onDelete: (url: string) => Promise<void>;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append("image", selectedFile);

            const response = await fetch(
                `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
                {
                    method: "POST",
                    body: formData,
                }
            );

            const data = await response.json();
            if (data.success) {
                await onUpload(data.data.url, selectedFile.name);
                setSelectedFile(null);
                setPreviewUrl(null);
            }
        } catch (error) {
            console.error("Upload failed:", error);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <Shield className="w-4 h-4" />
                    Manage STI/Drug Tests
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>STI/Drug Test Documents</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Upload Section */}
                    <div className="border-2 border-dashed rounded-lg p-4 text-center">
                        <label className="cursor-pointer">
                            <div className="flex flex-col items-center gap-2">
                                <Upload className="w-8 h-8 text-gray-400" />
                                <p className="text-sm text-gray-500">
                                    {selectedFile
                                        ? selectedFile.name
                                        : "Click to select a document"}
                                </p>
                                <input
                                    type="file"
                                    accept="image/*,.pdf"
                                    className="hidden"
                                    onChange={handleFileChange}
                                />
                            </div>
                        </label>

                        {previewUrl && (
                            <div className="mt-4 relative">
                                <Image
                                    src={previewUrl}
                                    alt="Document preview"
                                    width={300}
                                    height={400}
                                    className="mx-auto max-h-40 object-contain"
                                />
                                <button
                                    onClick={() => {
                                        setSelectedFile(null);
                                        setPreviewUrl(null);
                                    }}
                                    className="absolute top-0 right-0 bg-red-500 rounded-full p-1"
                                >
                                    <X className="w-4 h-4 text-white" />
                                </button>
                            </div>
                        )}

                        <Button
                            onClick={handleUpload}
                            disabled={!selectedFile || isUploading}
                            className="mt-4 w-full gap-2"
                        >
                            {isUploading ? "Uploading..." : "Upload Document"}
                            {isUploading ? null : <Upload className="w-4 h-4" />}
                        </Button>
                    </div>

                    {/* Existing Documents */}
                    {documents.length > 0 && (
                        <div>
                            <h3 className="font-medium mb-2">Your Documents</h3>
                            <div className="space-y-2">
                                {documents.map((doc, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between p-2 border rounded"
                                    >
                                        <div className="flex items-center gap-2">
                                            <FileText className="w-4 h-4 text-gray-500" />
                                            <div className="flex flex-col">
                        <span className="text-sm font-medium truncate max-w-xs">
                          {doc.name}
                        </span>
                                                <span className="text-xs text-gray-500">
                          {new Date(doc.date).toLocaleDateString()}
                        </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => onDelete(doc.url)}
                                            className="text-red-500 hover:text-red-700"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
