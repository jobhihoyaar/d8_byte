import { NextRequest, NextResponse } from "next/server";
import cloudinary from "cloudinary";

export const dynamic = "force-dynamic"; // 🔥 Fix static generation error

cloudinary.v2.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
    api_secret: process.env.NEXT_PUBLIC_CLOUDINARY_API_SECRET,
    secure: true,
});

export async function POST(req: NextRequest) {
    console.log("Req detected");
    // console.log(process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY);
    try {
        const { publicId } = await req.json(); // Use req.json() instead of req.body
        console.log(publicId);

        if (!publicId) {
            return NextResponse.json({ error: "Missing publicId" }, { status: 400 });
        }

        const result = await cloudinary.v2.uploader.destroy(publicId);
        return NextResponse.json({ message: "Image deleted", result });
    } catch (error) {
        console.error("Cloudinary Deletion Error:", error);
        return NextResponse.json({ error: "Failed to delete image" }, { status: 500 });
    }
}
