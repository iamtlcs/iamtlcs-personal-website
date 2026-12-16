import type { Metadata } from "next";
import localFont from "next/font/local";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import "./portfolio.css";
import "./track.css";
import "./motion.css";
import "./ride.css";
import "./racing.css";

const sans = localFont({ src: "./fonts/dm-sans-latin-wght-normal.woff2", variable: "--sans", weight:"100 1000" });
const serif = localFont({ src: [
 { path: "./fonts/newsreader-latin-400-normal.woff2", weight:"400", style:"normal" },
 { path: "./fonts/newsreader-latin-400-italic.woff2", weight:"400", style:"italic" }
], variable: "--serif" });
const racing = localFont({ src: "./fonts/barlow-condensed-latin-800-italic.woff2", variable: "--racing", weight:"800", style:"italic", preload:false });

export const metadata: Metadata = {
  metadataBase: new URL('https://iamtlcs.vercel.app'),
  title: {
    default: "Simon Cheung Tak Leung - DevOps & Site Reliability Engineer",
    template: "%s | Simon Cheung Tak Leung"
  },
  description: "Simon Cheung is a DevOps engineer in Hong Kong working on infrastructure automation, observability and site reliability.",
  keywords: [
    "Simon Cheung", 
    "Simon Cheung Tak Leung", 
    "Site Reliability Engineering",
    "DevOps Engineer", 
    "React Developer",
    "Node.js Developer",
    "JavaScript Developer",
    "TypeScript Developer",
    "AWS Solutions Architect",
    "Azure Developer",
    "Cloud Engineer",
    "Frontend Developer",
    "Backend Developer",
    "Web Developer",
    "Software Engineer",
    "Hong Kong Developer",
    "CUHK Graduate",
    "Statistics Graduate",
    "Portfolio",
    "Web Development",
    "Cloud Computing",
    "DevOps",
    "CI/CD",
    "Terraform",
    "Docker",
    "Kubernetes",
    "Python Developer",
    "Next.js Developer",
    "TailwindCSS",
    "Responsive Design",
    "GitHub Developer",
    "LinkedIn Profile",
    "Open Source Contributor",
    "Tech Professional Hong Kong"
  ],
  authors: [{ name: "Simon Cheung Tak Leung", url: "https://iamtlcs.vercel.app" }],
  creator: "Simon Cheung Tak Leung",
  publisher: "Simon Cheung Tak Leung",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://iamtlcs.vercel.app',
    siteName: 'Simon Cheung Tak Leung - Portfolio',
    title: 'Simon Cheung Tak Leung - DevOps & Site Reliability Engineer',
    description: 'Simon Cheung is a DevOps engineer in Hong Kong working on infrastructure automation, observability and site reliability.',
    images: [
      {
        url: '/MyPhoto1.png',
        width: 1200,
        height: 630,
        alt: 'Simon Cheung Tak Leung - DevOps & Site Reliability Engineer',
        type: 'image/png',
      }
    ],
  },
  alternates: {
    canonical: 'https://iamtlcs.vercel.app',
  },
  category: 'Technology',
  classification: 'Portfolio Website',
  referrer: 'origin-when-cross-origin',
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Simon Cheung Tak Leung",
    "alternateName": "Simon Cheung",
    "jobTitle": ["DevOps Engineer"],
    "description": "DevOps engineer focused on infrastructure automation, observability and site reliability.",
    "url": "https://iamtlcs.vercel.app",
    "image": "https://iamtlcs.vercel.app/MyPhoto1.png",
    "sameAs": [
      "https://www.linkedin.com/in/iamtlcs",
      "https://github.com/iamtlcs"
    ],
    "mainEntityOfPage": {
      "@type": "ProfilePage",
      "@id": "https://iamtlcs.vercel.app"
    },
    "alumniOf": {
      "@type": "CollegeOrUniversity",
      "name": "The Chinese University of Hong Kong",
      "sameAs": "https://www.cuhk.edu.hk/"
    },
    "hasCredential": [
      {
        "@type": "EducationalOccupationalCredential",
        "name": "Bachelor of Science in Statistics",
        "educationalLevel": "Bachelor",
        "credentialCategory": "degree"
      }
    ],
    "knowsAbout": [
      "JavaScript", "TypeScript", "React", "Node.js", "Python",
      "AWS", "Azure", "DevOps", "Cloud Computing", "Terraform",
      "Docker", "Kubernetes", "CI/CD", "Full Stack Development"
    ],
    "workLocation": {
      "@type": "Place",
      "name": "Hong Kong"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "professional",
      "url": "https://www.linkedin.com/in/iamtlcs"
    }
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){var t;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.classList.toggle('dark',t==='dark');document.documentElement.style.colorScheme=t})()` }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <meta name="theme-color" content="#1e293b" />
        <meta name="msapplication-TileColor" content="#1e293b" />
        <meta name="google-site-verification" content="your-google-site-verification-code" />
        <link rel="canonical" href="https://iamtlcs.vercel.app" />
        
        {/* LinkedIn specific meta tags */}
        <meta property="profile:first_name" content="Simon" />
        <meta property="profile:last_name" content="Cheung Tak Leung" />
        <meta property="profile:username" content="iamtlcs" />
        
        {/* GitHub specific meta tags */}
        <meta name="github-username" content="iamtlcs" />
        <meta name="developer-profile" content="https://github.com/iamtlcs" />
      </head>
      <body 
        className={`${sans.variable} ${serif.variable} ${racing.variable} antialiased`}
        suppressHydrationWarning={true}
      >
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
