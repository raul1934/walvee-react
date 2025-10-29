
import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useNavigate, Outlet } from "react-router-dom";
import { getRedirectResult, signOut } from "firebase/auth";
import { auth } from "@/firebase/config";
import Navbar from "../components/layout/Navbar";
import Sidebar from "../components/layout/Sidebar";
import { useAuth } from "@/hooks/useAuth";

export default function Layout({ currentPageName }) {
  const { user, loading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkRedirectResult = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result?.user) {
          // User signed in successfully. Redirect to home.
          navigate("/home", { replace: true });
        }
      } catch (error) {
        console.error("Error getting redirect result:", error);
      }
    };

    if (!user && !loading) {
      checkRedirectResult();
    }
  }, [user, loading, navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const navigateToLogin = () => navigate("/login");

  return (
    <div className="flex h-screen bg-[#0D0D0D]">
      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        user={user}
        currentPageName={currentPageName}
        onLogout={handleLogout}
        onLogin={navigateToLogin}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar
          onMenuClick={() => setIsSidebarOpen(prev => !prev)}
          user={user}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto pt-16">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-lg font-semibold text-white">Loading...</p>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}

Layout.propTypes = {
  currentPageName: PropTypes.string.isRequired,
};
