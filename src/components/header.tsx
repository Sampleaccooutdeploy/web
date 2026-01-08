import Image from "next/image";
import Link from "next/link";
import { FaHome } from "react-icons/fa";

export function Header() {
    return (
        <header className="w-full flex flex-col bg-background shadow-md sticky top-0 z-50">
            {/* Top Section: Banner Image */}
            <div className="w-full flex justify-center bg-saffron border-b border-white/10">
                <div className="relative w-full max-w-7xl h-16 md:h-20 overflow-hidden">
                    {/* Using object-fit contain/cover to show the uploaded banner properly */}
                    <Image
                        src="/header-new.jpg"
                        alt="Kanchi Kamakoti Peetam Lineage"
                        fill
                        className="object-contain object-center"
                        priority
                    />
                </div>
            </div>

            {/* Bottom Section: Primary Bar (Saffron) */}
            <div className="w-full bg-saffron py-3 px-4 shadow-sm border-b-4 border-primary">
                <div className="max-w-7xl mx-auto flex flex-col md:grid md:grid-cols-3 items-center gap-4 md:gap-0">

                    {/* Left Spacer (Desktop only) */}
                    <div className="hidden md:block"></div>

                    {/* Centered Title */}
                    <div className="flex justify-center w-full">
                        <Link href="/" className="text-center group flex flex-col items-center gap-1">
                            <h1 className="text-white font-serif font-bold text-lg md:text-xl tracking-wide drop-shadow-sm group-hover:opacity-90 transition-opacity uppercase">
                                Kanchi Kamakoti Peetam
                            </h1>
                            <p className="text-white/90 text-xs md:text-sm font-medium tracking-widest uppercase group-hover:text-white transition-colors border-t border-white/20 pt-1 px-4">
                                Lead Management System
                            </p>
                        </Link>
                    </div>

                    {/* Right Navigation */}
                    <div className="flex justify-center md:justify-end w-full">
                        <nav className="flex items-center">
                            <Link
                                href="/"
                                className="flex items-center gap-2 bg-white text-saffron px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider shadow-sm hover:bg-neutral-50 hover:shadow-md transition-all transform hover:-translate-y-0.5"
                            >
                                <FaHome className="w-4 h-4" />
                                <span>Home</span>
                            </Link>
                        </nav>
                    </div>
                </div>
            </div>
        </header >
    );
}
