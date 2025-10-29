
import { getAuth, GoogleAuthProvider, signInWithRedirect } from "firebase/auth";
import logo from "@/assets/logo.png";

export default function Login() {
  const handleGoogle = async () => {
    const auth = getAuth();
    const provider = new GoogleAuthProvider();
    try {
      await signInWithRedirect(auth, provider);
      // After a successful sign-in, the page will redirect to Google for authentication.
      // After authentication, Google will redirect back to your app.
      // You'll need to handle the redirect result, typically by using `getRedirectResult`
      // in a component that's always rendered, like your main App component or a layout component.
      // The navigation to the home page should be handled there, after the user's
      // authentication state is confirmed.
    } catch (error) {
      console.error("Google Sign-In Error:", error);
      // TODO: Show an error message to the user
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0D0D0D] flex items-center justify-center p-4">
      <div className="w-full max-w-sm mx-auto bg-[#131313] border border-[#262626] rounded-2xl shadow-lg p-8 text-center">
        <img src={logo} alt="Walvee" className="h-12 w-auto mx-auto mb-6" />

        <h1 className="text-2xl font-bold text-white mb-2">
          Welcome to Walvee
        </h1>
        <p className="text-gray-400 mb-8">
          Sign in to continue your journey.
        </p>

        <button
          onClick={handleGoogle}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white text-black font-semibold rounded-lg hover:bg-gray-200 transition-colors"
        >
          <svg className="w-6 h-6" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v8.51h13.04c-.58 2.77-2.22 5.12-4.51 6.62l7.98 6.19c4.63-4.28 7.3-10.33 7.3-17.77z"></path>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.98-6.19c-2.11 1.43-4.78 2.28-7.91 2.28-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            <path fill="none" d="M0 0h48v48H0z"></path>
          </svg>
          Sign in with Google
        </button>

        <p className="text-xs text-gray-500 mt-8">
          By continuing, you agree to our Terms of Service.
        </p>
      </div>
    </div>
  );
}
