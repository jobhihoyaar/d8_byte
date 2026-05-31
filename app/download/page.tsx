"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import DotPattern from "@/components/DotPattern";
import Card from "@/components/Card";
import BlurFade from "@/components/magicui/blur-fade";
import { useState, useEffect } from "react";
import { MdFileDownload } from "react-icons/md";

export default function DownloadPage() {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="text-white font-body h-content w-screen bg-black p-4 md:p-4 md:pl-12 md:pr-12 text-1xl">
      <div className="w-full h-full">
        <nav className="flex flex-row justify-between items-center w-full">
          <Link href={"/"}>
            <div className="flex flex-row justify-around items-center">
              <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">
                d8
              </h6>
              <h6 className="text-white text-2xl md:text-3xl">byte</h6>
            </div>
          </Link>
        </nav>

        <div className="w-full mt-4 md:mt-0 flex items-center justify-center bg-[url('/bg.webp')] bg-cover bg-center bg-no-repeat relative overflow-hidden">
          <div
            className="absolute inset-0 bg-[url('/bg.webp')] bg-cover bg-center bg-no-repeat"
            style={{ filter: "blur(5px)" }}
          ></div>
          
          <div className="max-w-7xl w-full flex flex-col lg:flex-row items-center justify-between rounded-xl pr-4 sm:pr-8 relative z-10">
            <div className="w-full lg:w-1/2 lg:mb-0">
              <BlurFade delay={0.15}>
                <h1 className="text-5xl sm:text-5xl lg:text-6xl font-bold font-heading leading-relaxed sm:mb-4">
                  DOWNLOAD D8BYTE{" "}
                  <span className="text-[#fe3e00]">NOW</span>
                </h1>
              </BlurFade>

              <BlurFade delay={0.2}>
                <p className="text-lg sm:text-xl opacity-60 font-normal mb-8 max-w-[564px]">
                  Get the best dating experience on your mobile device.
                  <br />
                  Connect with amazing people, anytime, anywhere.
                  <br />
                  Start your journey today!
                </p>
              </BlurFade>

              <BlurFade delay={0.25}>
                <div className="flex flex-wrap gap-5 mb-12">
                  <button
                    className="relative bg-[#fe3e00] py-4 px-10 font-medium text-white border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-[#fe3e00] hover:border-white"
                    onClick={() => window.open('https://play.google.com/store', '_blank')}
                  >
                    <span className="relative z-10 flex items-center">
                      <MdFileDownload className="w-6 h-6 mr-2" />
                      Download on Google Play
                    </span>
                    <span className="absolute inset-0 bg-white scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                  </button>
                </div>
              </BlurFade>
            </div>

            <div className="w-full lg:w-1/2 flex justify-center lg:justify-end mt-4 lg:mt-0">
              <div className="relative w-full max-w-[400px] sm:max-w-[520px] md:max-w-[600px] lg:max-w-3xl h-[550px] sm:h-[650px] md:h-[700px] lg:h-[750px]">
                <Card
                  src="/pic1.webp"
                  alt="App Preview"
                  width={490}
                  height={259}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] sm:w-[420px] md:w-[490px] lg:w-[490px]"
                  isVisible={isVisible}
                  initialTransform="translate(-45%, -120%) rotate(8deg)"
                />
                <Card
                  src="/pic2.avif"
                  alt="App Preview"
                  width={294}
                  height={305}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] sm:w-[252px] md:w-[294px] lg:w-[294px]"
                  isVisible={isVisible}
                  initialTransform="translate(-85%, -30%) rotate(-8deg)"
                />
                <Card
                  src="/pic3.webp"
                  alt="App Preview"
                  width={274}
                  height={305}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] sm:w-[235px] md:w-[274px] lg:w-[274px]"
                  isVisible={isVisible}
                  initialTransform="translate(-10%, 10%) rotate(16deg)"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-muted-foreground">
          <p>By downloading, you agree to our Terms of Service and Privacy Policy</p>
        </div>
      </div>
    </div>
  );
}
