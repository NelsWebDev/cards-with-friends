import { IconCardsFilled, IconLogout, IconMenu2, IconSettings, IconStack2, IconStar } from '@tabler/icons-react';
import { Button, Menu, Modal } from '@mantine/core';
import { useAuth, useGame } from '../hooks';
import SettingsPane from './SettingsPane';
import { useState } from 'react';
import { Link } from 'react-router';

export function HeaderMenu() {
  const { gameStarted, startGame, endGame } = useGame();
  const [opened, setOpened] = useState(false);
  const { logout } = useAuth();

  return (
    <>
      <Modal size="xl" opened={opened} onClose={() => setOpened(false)} title="Settings" centered>
        <SettingsPane showMySettings />
      </Modal>
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="brand">
            <span className="brand-mark"><IconCardsFilled size={21} /></span>
            <span>cards<span className="brand-accent">with</span>friends</span>
          </Link>
          <div className="header-actions">
            <Button className="header-primary" size="sm" onClick={gameStarted ? endGame : startGame}
              leftSection={gameStarted ? <IconStar size={16} /> : <IconCardsFilled size={16} />}>
              {gameStarted ? 'End game' : 'Start game'}
            </Button>
            <div className="desktop-nav">
              <Button component={Link} to="/decks" variant="subtle" leftSection={<IconStack2 size={17} />}>Decks</Button>
              <Button variant="subtle" leftSection={<IconSettings size={17} />} onClick={() => setOpened(true)}>Settings</Button>
              <Button variant="subtle" leftSection={<IconLogout size={17} />} onClick={logout}>Log out</Button>
            </div>
            <Menu position="bottom-end" shadow="md">
              <Menu.Target>
                <button className="mobile-menu" aria-label="Open menu"><IconMenu2 size={22} /></button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item component={Link} to="/decks" leftSection={<IconStack2 size={17} />}>Decks</Menu.Item>
                <Menu.Item leftSection={<IconSettings size={17} />} onClick={() => setOpened(true)}>Settings</Menu.Item>
                <Menu.Item leftSection={<IconLogout size={17} />} onClick={logout}>Log out</Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </div>
        </div>
      </header>
    </>
  );
}
