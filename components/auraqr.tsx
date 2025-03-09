"use client";

import React, { useState, useRef, useEffect } from "react";
import QRCodeStyling from "qr-code-styling";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster, toast } from "react-hot-toast";

const generateQRCode = (data: string, width: number = 300, height: number = 300) => {
    if (typeof window === 'undefined') {
        return null;
    }
    const qr = new QRCodeStyling({
        width,
        height,
        type: "svg",
        dotsOptions: { type: "rounded", color: "#4A5568" },
        backgroundOptions: { color: "#F9FAFB" },
        cornersSquareOptions: { type: "extra-rounded", color: "#2D3748" },
    });
    qr.update({ data });
    return qr;
};

export default function AuraQR() {
    const [url, setUrl] = useState("example.com");
    const [history, setHistory] = useState<{ url: string; qr: QRCodeStyling | null }[]>([]);
    const [showHistory, setShowHistory] = useState(false);
    const qrRef = useRef<HTMLDivElement | null>(null);
    const [mainQRCode, setMainQRCode] = useState(() => generateQRCode("https://example.com"));

    useEffect(() => {
        if (qrRef.current && mainQRCode) {
            qrRef.current.innerHTML = "";
            mainQRCode.append(qrRef.current);
        }
    }, [mainQRCode, qrRef]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newUrl = e.target.value;
        setUrl(newUrl);
        if (newUrl.trim() !== "") {
            const qrCode = generateQRCode(newUrl);
            if (qrCode) {
                setMainQRCode(qrCode);
            }
        }
    };

    const handleSave = () => {
        if (url.trim() === "") {
            toast.error("Please enter a valid URL");
            return;
        }
        if (!history.some(item => item.url === url)) {
            const qrCode = generateQRCode(url, 80, 80);
            if (qrCode) {
                setHistory((prev) => [{ url, qr: qrCode }, ...prev]);
                toast.success("QR Code Saved to History!");
            }
        } else {
            toast.error("QR Code already saved!");
        }
    };

    const handleDownload = async (qr: QRCodeStyling | null, filename: string = "qr-code") => {
        if (qr) {
            try {
                await qr.download({ name: filename, extension: "svg" });
                toast.success("QR Code Saved!");
            } catch {
                toast.error("Failed to save QR Code.");
            }
        }
    };

    return (
        <div className="flex flex-col items-center space-y-6 p-8 max-w-lg mx-auto text-center bg-white shadow-lg rounded-xl border border-gray-300">
            <h1 className="text-4xl font-extrabold text-gray-800 tracking-tight">AuraQR</h1>
            <p className="text-lg text-gray-500">Effortless QR sharing, designed for the future.</p>
            <Input
                type="text"
                placeholder="Enter your URL"
                value={url}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-700 bg-gray-100"
            />
            <div ref={qrRef} className="mt-4 bg-gray-50 p-5 rounded-lg shadow-inner border border-gray-200 flex justify-center max-w-[90%] overflow-hidden"></div>
            <Button onClick={handleSave} className="px-6 py-3 bg-gray-800 hover:bg-gray-900 text-white rounded-lg shadow-md">
                Save
            </Button>
            <Button onClick={() => handleDownload(mainQRCode)} className="px-6 py-3 bg-gray-700 hover:bg-gray-800 text-white rounded-lg shadow-md">
                Download QR Code
            </Button>
            <Button onClick={() => setShowHistory(!showHistory)} className="px-6 py-3 mt-4 bg-gray-600 hover:bg-gray-700 text-white rounded-lg shadow-md">
                {showHistory ? "Hide History" : "Show History"}
            </Button>
            {showHistory && (
                <div className="w-full mt-4 bg-gray-100 p-4 rounded-lg shadow-md border border-gray-300 overflow-auto">
                    <h2 className="text-xl font-semibold text-gray-700 mb-2">QR Code History</h2>
                    <ul className="text-gray-600 text-left space-y-3">
                        {history.length === 0 ? (
                            <li className="text-gray-500">No QR codes saved yet.</li>
                        ) : (
                            history.map((item, index) => (
                                <li key={index} className="p-3 border border-gray-300 rounded-lg bg-white shadow-sm flex items-center justify-between">
                                    <div className="flex items-center space-x-3 w-full">
                                        <div ref={(el) => { if (el && item.qr) item.qr.append(el); return undefined; }} className="w-20 h-20 flex-shrink-0"></div>
                                        <span className="text-gray-700 truncate max-w-[150px] overflow-hidden" title={item.url}>
                                            {item.url}
                                        </span>
                                    </div>
                                    <Button onClick={() => handleDownload(item.qr, `qr-${index}`)} className="px-4 py-2 bg-gray-700 hover:bg-gray-800 text-white rounded-lg shadow-md">
                                        Download
                                    </Button>
                                </li>
                            ))
                        )}
                    </ul>
                </div>
            )}
            <Toaster position="bottom-center" toastOptions={{
                className: "bg-gray-900 text-white text-sm px-4 py-2 rounded-lg shadow-lg"
            }} />
        </div>
    );
}