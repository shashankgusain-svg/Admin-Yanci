import "@/globals.css";
import React, { useEffect } from "react";
import { Inter } from "next/font/google";
import { installAppCheckFetch } from "@/services/appCheck";
import "../styles/datepicker.css";
import Head from "next/head";
import RootLayout from "@/components/layouts/layout";
import { useRouter } from "next/router";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { SessionProvider } from "@/contexts/session/SessionContext";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export default function App({ Component, pageProps }) {
  const router = useRouter();

  useEffect(() => {
    installAppCheckFetch();
  }, []);

  const shouldUseLayout = router.pathname !== "/login";

  return (
    <SessionProvider>
      <Head>
        <link rel="icon" href="/favicon.ico" />
        <title>Yanci</title>
      </Head>
      <main className={`${inter.variable} relative`}>
        {shouldUseLayout ? (
          <RootLayout>
            <Component {...pageProps} />
          </RootLayout>
        ) : (
          <Component {...pageProps} />
        )}
        <ToastContainer
          position="bottom-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
      </main>
    </SessionProvider>
  );
}
