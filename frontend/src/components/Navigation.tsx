"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAuthenticated, clearToken } from "@/lib/auth";
import { useState, useEffect } from "react";

export default function Navigation() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    setAuthenticated(isAuthenticated());
  }, []);

  const handleLogout = () => {
    clearToken();
    setAuthenticated(false);
    router.push("/");
  };

  return (
    <nav className="bg-primary text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link href="/" className="text-2xl font-bold">
            🚀 ValleySpeak AI
          </Link>

          {authenticated ? (
            <div className="flex gap-6 items-center">
              <Link href="/glossary" className="hover:text-gray-200">
                Glossary
              </Link>
              <Link href="/practice" className="hover:text-gray-200">
                Practice
              </Link>
              <Link href="/coach" className="hover:text-gray-200">
                Coach
              </Link>
              <Link href="/learning" className="hover:text-gray-200">
                My Learning
              </Link>
              <button
                onClick={handleLogout}
                className="bg-secondary hover:bg-red-700 px-4 py-2 rounded"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-4">
              <Link
                href="/login"
                className="hover:text-gray-200"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="bg-secondary hover:bg-red-700 px-4 py-2 rounded"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
