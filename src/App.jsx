import { useState } from "react";
import RegistrationForm from "./components/registrationForm";
import UserProfile from "./components/userProfile";

export default function App() {
  const [user, setUser] = useState(null);

  return (
    <div style={{ padding: 24 }}>
      {!user ? (
        <RegistrationForm onRegistered={setUser} />
      ) : (
        <UserProfile user={user} onLogout={() => setUser(null)} />
      )}
    </div>
  );
}
