import './globals.css';
import type { Metadata } from 'next';
import { Bebas_Neue, Oswald, Poppins, Montserrat, Great_Vibes, Satisfy, Inter } from 'next/font/google';
import LocationTracker from '@/components/LocationTracker';
import ClientWrapper from "@/components/ClientWrapper";
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/context/AuthContext';
import Footer from '@/components/Footer';

const oswald = Oswald({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-heading' });
const bebasNeue = Bebas_Neue({ subsets: ['latin'], weight: ['400'], variable: '--font-heading' });
const poppins = Poppins({ subsets: ['latin'], weight: ['300', '400', '600'], variable: '--font-body' });
const montserrat = Montserrat({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-body' });
const greatVibes = Great_Vibes({ subsets: ['latin'], weight: ['400'], variable: '--font-accent' });
const satisfy = Satisfy({ subsets: ['latin'], weight: ['400'], variable: '--font-accent' });
const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'd8byte',
  description: 'Connect, Chat, and Share Moments',
  icons: {
    icon: '/favicon.ico',
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} ${oswald.variable} ${bebasNeue.variable} ${poppins.variable} ${montserrat.variable} ${greatVibes.variable} ${satisfy.variable} bg-background text-foreground`}
        suppressHydrationWarning
      >
        <AuthProvider>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
            <ClientWrapper>
              <LocationTracker />
              <div className="flex-1">
                {children}
              </div>
              <Footer/>
            </ClientWrapper>
            <Toaster />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}