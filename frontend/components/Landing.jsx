import { useAuth } from "@clerk/clerk-react";
import { useEffect } from "react";
import { SignedOut, SignIn } from "@clerk/clerk-react";
import { useNavigate } from "react-router";


function Landing() {
  const { isSignedIn } = useAuth();
  const navigate = useNavigate();


  useEffect(() => {
    if (isSignedIn) {
      navigate("/dashboard");
    }
  }, [isSignedIn, navigate]);

  return (
    <div className="min-h-screen w-full grid grid-cols-1 md:grid-cols-2">
      {/* LEFT SIDE–Branding/Info */}
      
      <div className="hidden md:flex flex-col justify-center px-16 bg-gradient-to-br from-primary to-secondary text-primary-content">
        <h1 className="text-5xl font-bold mb-6 leading-tight">
          Simple. Secure. <br /> Digital Wallet
        </h1>

        <p className="text-lg opacity-90 mb-8 max-w-md">
          Send and receive money instantly with complete transparency and
          bank-grade security. Built for speed, trust, and simplicity.
        </p>

        <ul className="space-y-4 text-lg">
          <li className="flex items-center gap-3">
            Instant peer-to-peer transfers
          </li>
          <li className="flex items-center gap-3">
            End-to-end encrypted transactions
          </li>
          <li className="flex items-center gap-3">
            Real-time transaction tracking
          </li>
        </ul>

        <div className="mt-10 text-sm opacity-80">
          Trusted by users for safe digital payments
        </div>
      </div>

      {/* RIGHT SIDE–Clerk Auth */}
      <div className="flex items-center justify-center bg-base-200 px-6">
        <SignedOut>
          <div className="card bg-base-100 shadow-2xl w-full max-w-md p-8">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
              <p className="text-base-content/70">
                Sign in to access your wallet
              </p>
            </div>

            <SignIn
              routing="hash"
              appearance={{
                elements: {
                  card: "shadow-none p-0 bg-transparent",
                  headerTitle: "hidden",
                  headerSubtitle: "hidden",
                },
              }}
            />

            <div className="text-center mt-6 text-sm text-base-content/60">
              Your data is protected with industry-standard security
            </div>
          </div>
        </SignedOut>
      </div>
    </div>
  );
}

export default Landing;
