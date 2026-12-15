import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { Button, PasswordInput, Text, TextInput, Title } from "@mantine/core";
import { IconCardsFilled } from "@tabler/icons-react";
import ThemeSelector from "../../components/ThemeSelector";

const LoginPage = () => {
  const [usernameInput, setUsernameInput] = useState(import.meta.env.VITE_AUTOFILL_USERNAME || '');
  const [passwordInput, setPasswordInput] = useState(import.meta.env.VITE_AUTOFILL_PASSWORD || '');
  const { login, errorMessage, isAuthenticated, disconnected, reconnect, usernameTaken, chooseUsername } = useAuth();
  const [newUsername, setNewUsername] = useState('');

  if (localStorage.getItem('authToken') && !isAuthenticated && !errorMessage) {
    return <div className="login-loading">Loading your game...</div>;
  }

  return (
    <main className="login-page">
      <div className="login-wrap">
        <div className="login-brand"><span className="brand-mark"><IconCardsFilled size={22} /></span> cards<span>with</span>friends</div>
        <div className="login-card">
          <span className="eyebrow">GOOD TIMES START HERE</span>
          <Title order={1}>Gather your<br />favorite people.</Title>
          <Text className="section-description">A little friendly competition, one card at a time.</Text>
          {errorMessage && <Text c="red" size="sm" mt="md" role="alert">{errorMessage}</Text>}
          {usernameTaken ? (
            <form onSubmit={(event) => { event.preventDefault(); if (newUsername.trim()) chooseUsername(newUsername); }}>
              <TextInput label="New name" placeholder="Your name" required autoFocus
                onChange={e => setNewUsername(e.currentTarget.value)} value={newUsername} />
              <Button type="submit" fullWidth size="md" mt="lg" disabled={!newUsername.trim()}>Rejoin game</Button>
            </form>
          ) : !disconnected || errorMessage === "You are logged out" ? (
            <form onSubmit={(event) => { event.preventDefault(); login(usernameInput, passwordInput); }}>
              <TextInput label="Your name" placeholder="What should we call you?" required
                onChange={e => setUsernameInput(e.currentTarget.value)} value={usernameInput} />
              <PasswordInput label="Game password" placeholder="Enter the game password" required mt="md"
                onChange={e => setPasswordInput(e.currentTarget.value)} value={passwordInput} />
              <Button type="submit" fullWidth size="md" mt="lg">Join the game</Button>
            </form>
          ) : <Button fullWidth size="md" mt="xl" onClick={() => reconnect()}>Rejoin game</Button>}
        </div>
        <div className="login-theme"><span>Make yourself at home</span><ThemeSelector /></div>
      </div>
    </main>
  );
};

export default LoginPage;
