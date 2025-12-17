import * as React from "react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24 bg-background">
      <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-primary-500 to-accent-500 bg-clip-text text-transparent">
        Wellpath Voice Analytics
      </h1>
      <Link
        href="/dashboard"
        className="px-6 py-3 bg-gradient-primary text-white rounded-lg hover:opacity-90 transition-opacity font-medium"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}
