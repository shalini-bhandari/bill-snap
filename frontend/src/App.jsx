import { useEffect, useState } from "react";
import Header from "./components/Header";
import UploadSection from "./components/UploadSection";
import RecentBills from "./components/RecentBills";
import "./App.css";
import Auth from "./components/Auth";
import { apiRequest } from "./api";

function App() {
  const [bills, setBills] = useState([]);
  const [loadingBills, setLoadingBills] = useState(true);
  const [storageError, setStorageError] = useState("");
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Load previously saved bills when the app starts
  useEffect(() => {
    if(!user) {
      setBills([]);
      setLoadingBills(false);
      return;
    }
    async function loadBills() {
      setLoadingBills(true);
      try {
        const savedBills = await apiRequest("/api/receipts/");
        setBills(savedBills);
        setStorageError("");
      } catch (error) {
        console.error("Unable to load saved bills:", error);
        setStorageError(error.message || "Unable to load your receipts.");
      } finally {
        setLoadingBills(false);
      }
    }

    loadBills();
  }, [user]);

  useEffect(() => {
    async function checkAuthentication() {
      const token = sessionStorage.getItem("billSnapAccessToken");

      if(!token) {
        setCheckingAuth(false);
        return;
      }
      try{
        const currentUser = await apiRequest("/api/auth/me");
        setUser(currentUser);
      } catch(error) {
        sessionStorage.removeItem("billSnapAccessToken");
        setUser(null);
      } finally {
        setCheckingAuth(false);
      }
    }
    checkAuthentication();
  }, []);

  // Save a new receipt to PostgreSQL
  async function handleBillSaved(newBill) {
    try {
      const savedBill = await apiRequest("/api/receipts/", {
        method: "POST",
        body: JSON.stringify({
          merchant_name: newBill.merchant_name,
          bill_date: newBill.bill_date || null,
          total_amount: newBill.total_amount,
          category: newBill.category,
        }),
      });

      // Keep the image locally for the current session.
      const billWithImage = {
        ...savedBill,
        image: newBill.image,
      };

      setBills((previousBills) => [
        billWithImage,
        ...previousBills,
      ]);

      setStorageError("");
    } catch (error) {
      console.error("Unable to save receipt:", error);
      throw new Error(error.message || "Could not save this receipt.");
    }
  }

  async function handleBillDeleted(billId) {
    try {
      await apiRequest(`/api/receipts/${billId}`, {
        method: "DELETE",
      });

      setBills((previousBills) =>
        previousBills.filter((bill) => bill.id !== billId)
      );

      setStorageError("");
    } catch (error) {
      console.error("Unable to delete receipt:", error);
      setStorageError(error.message || "Unable to delete this receipt. Please try again.");
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("billSnapAccessToken");
    setUser(null);
    setBills([]);
    setStorageError("");
  }

  async function handleLogin() {
    const currentUser = await apiRequest("/api/auth/me");
    setUser(currentUser);
  }

  if (checkingAuth) {
    return (
      <div className="app-container">
        <Header />
        <main className="main-content">
          <p>Checking your session...</p>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app-container">
        <Header />
        <main className="main-content">
          <Auth onLogin={handleLogin} />
        </main>
        <footer className="footer">
          Made for smarter everyday spending.
        </footer>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Header onLogout={handleLogout}/>

      <main className="main-content">
        <UploadSection onBillSaved={handleBillSaved} />

        {storageError && (
          <p className="error-message" role="alert">
            {storageError}
          </p>
        )}

        {loadingBills ? (
          <p>Loading your saved bills...</p>
        ) : (
          <RecentBills
            bills={bills}
            onBillDeleted={handleBillDeleted}
          />
        )}
      </main>

      <footer className="footer">
        Made for smarter everyday spending.
      </footer>
    </div>
  );
}
export default App;
