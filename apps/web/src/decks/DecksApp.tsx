import { Anchor, Button, Center, Container, Group, Loader, Text } from "@mantine/core";
import { Link, Navigate, Route, Routes } from "react-router";
import { DeckAuthProvider } from "./DeckAuthProvider";
import { useDeckAuth } from "./deckAuthContext";
import AuthPage from "./AuthPage";
import DeckListPage from "./DeckListPage";
import CreateDeckPage from "./CreateDeckPage";
import ManageDeckPage from "./ManageDeckPage";

const DeckRoutes = () => {
  const { account, loading, logout } = useDeckAuth();

  if (loading) {
    return (
      <Center h="100vh">
        <Loader />
      </Center>
    );
  }
  if (!account) return <AuthPage />;

  return (
    <>
      <header className="deck-header">
        <Container size="xl" py="sm">
          <Group justify="space-between" h="100%">
            <Group gap="lg">
              <Anchor component={Link} to="/decks" className="deck-brand" fw={800}>
                Deck studio
              </Anchor>
              <Anchor component={Link} to="/" size="sm">
                Back to game
              </Anchor>
            </Group>
            <Group gap="sm">
              <Text c="dimmed" size="sm" visibleFrom="sm">
                {account.email}
              </Text>
              <Button size="sm" variant="default" onClick={() => void logout()}>
                Log out
              </Button>
            </Group>
          </Group>
        </Container>
      </header>
      <Container size="xl" pb="xl" className="deck-workspace">
        <Routes>
          <Route index element={<DeckListPage />} />
          <Route path="create" element={<CreateDeckPage />} />
          <Route path=":deckId" element={<ManageDeckPage />} />
          <Route path="*" element={<Navigate to="/decks" replace />} />
        </Routes>
      </Container>
    </>
  );
};

const DecksApp = () => (
  <DeckAuthProvider>
    <DeckRoutes />
  </DeckAuthProvider>
);

export default DecksApp;
