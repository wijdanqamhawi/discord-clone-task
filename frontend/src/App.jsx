import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import axios from "axios";
import "./App.css";

const socket = io("http://localhost:5000");

const channels = ["general", "study", "gaming"];

function App() {
  const [screen, setScreen] = useState("login");
  const [user, setUser] = useState(null);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [activeChannel, setActiveChannel] = useState("general");
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");

  useEffect(() => {
    socket.emit("join_channel", activeChannel);

    socket.on("channel_messages", (oldMessages) => {
      setMessages(oldMessages);
    });

    socket.on("receive_message", (newMessage) => {
      setMessages((prev) => [...prev, newMessage]);
    });

    return () => {
      socket.off("channel_messages");
      socket.off("receive_message");
    };
  }, [activeChannel]);

  const register = async () => {
    try {
      const res = await axios.post("http://localhost:5000/auth/register", {
        username,
        email,
        password,
      });

      setUser(res.data.user);
      setScreen("chat");
    } catch (error) {
      alert(error.response?.data?.message || "Register failed");
    }
  };

  const login = async () => {
    try {
      const res = await axios.post("http://localhost:5000/auth/login", {
        email,
        password,
      });

      setUser(res.data.user);
      setScreen("chat");
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  const sendMessage = () => {
    if (!messageText.trim()) return;

    socket.emit("send_message", {
      username: user.username,
      text: messageText,
      channel: activeChannel,
    });

    setMessageText("");
  };

  if (screen === "login" || screen === "register") {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Mini Discord Clone</h1>
          <p>Real-time messaging app</p>

          {screen === "register" && (
            <input
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          )}

          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {screen === "login" ? (
            <>
              <button onClick={login}>Login</button>
              <span onClick={() => setScreen("register")}>
                Don't have an account? Register
              </span>
            </>
          ) : (
            <>
              <button onClick={register}>Create Account</button>
              <span onClick={() => setScreen("login")}>
                Already have an account? Login
              </span>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="chat-layout">
      <aside className="sidebar">
        <h2>Discord Clone</h2>
        <p className="user">Logged in as {user.username}</p>

        <h3>Channels</h3>
        {channels.map((channel) => (
          <button
            key={channel}
            className={activeChannel === channel ? "active" : ""}
            onClick={() => setActiveChannel(channel)}
          >
            # {channel}
          </button>
        ))}

        <button className="logout" onClick={() => setScreen("login")}>
          Logout
        </button>
      </aside>

      <main className="chat-main">
        <header>
          <h2># {activeChannel}</h2>
          <p>Send and receive messages in real-time</p>
        </header>

        <div className="messages">
          {messages.length === 0 ? (
            <p className="empty">No messages yet. Start the conversation!</p>
          ) : (
            messages.map((msg) => (
              <div className="message" key={msg.id}>
                <div>
                  <strong>{msg.username}</strong>
                  <small>{msg.time}</small>
                </div>
                <p>{msg.text}</p>
              </div>
            ))
          )}
        </div>

        <div className="message-input">
          <input
            placeholder={`Message #${activeChannel}`}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage}>Send</button>
        </div>
      </main>
    </div>
  );
}

export default App;