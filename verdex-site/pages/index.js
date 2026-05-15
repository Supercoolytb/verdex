import { useSession, signIn, signOut } from "next-auth/react";

export default function Home() {
  const { data: session } = useSession();

  return (
    <div style={{
      backgroundColor: "#000",
      minHeight: "100vh",
      padding: "40px",
      color: "#00ff88",
      fontFamily: "Arial, sans-serif",
      display: "flex",
      flexDirection: "column",
      alignItems: "center"
    }}>
      
      {/* Profile Section */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "20px",
        marginBottom: "40px",
        backgroundColor: "#0d0d0d",
        padding: "20px 30px",
        borderRadius: "12px",
        border: "1px solid #00ff88"
      }}>
        
        {/* Verdex Profile Picture */}
        <div style={{
          width: "80px",
          height: "80px",
          borderRadius: "50%",
          backgroundColor: "#00ff88",
          backgroundImage: "url('/verdex_pp.png')",
          backgroundSize: "cover",
          backgroundPosition: "center"
        }} />

        {/* Name + Description */}
        <div>
          <h1 style={{ margin: 0, fontSize: "28px", color: "#00ff88" }}>
            VERDEX
          </h1>
          <p style={{ margin: 0, color: "#b3ffdd" }}>
            Official streamer page – giveaways, rewards and community events.
          </p>
        </div>
      </div>

      {/* Giveaway Box */}
      <div style={{
        width: "100%",
        maxWidth: "500px",
        backgroundColor: "#0d0d0d",
        padding: "30px",
        borderRadius: "12px",
        border: "1px solid #00ff88",
        textAlign: "center"
      }}>
        <h2 style={{ marginBottom: "20px" }}>🎁 Giveaway Access</h2>

        {!session ? (
          <>
            <p>You must log in with Discord to access the giveaways.</p>
            <button
              onClick={() => signIn("discord")}
              style={{
                backgroundColor: "#00ff88",
                color: "#000",
                padding: "12px 20px",
                borderRadius: "8px",
                border: "none",
                fontWeight: "bold",
                cursor: "pointer",
                marginTop: "10px"
              }}
            >
              Login with Discord
            </button>
          </>
        ) : (
          <>
            <p>Welcome, {session.user.name}!</p>
            <a
              href="/giveaway"
              style={{
                display: "inline-block",
                backgroundColor: "#00ff88",
                color: "#000",
                padding: "12px 20px",
                borderRadius: "8px",
                textDecoration: "none",
                fontWeight: "bold",
                marginTop: "10px"
              }}
            >
              Enter Giveaway
            </a>

            <button
              onClick={() => signOut()}
              style={{
                display: "block",
                margin: "20px auto 0",
                backgroundColor: "#222",
                color: "#00ff88",
                padding: "10px 20px",
                borderRadius: "8px",
                border: "1px solid #00ff88",
                cursor: "pointer"
              }}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
}
