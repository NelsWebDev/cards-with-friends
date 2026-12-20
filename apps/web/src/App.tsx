import MyHand from './components/MyHand';
import { HeaderMenu } from './components/Navbar';
import RoundArea from './components/RoundArea';
import NotificationManager from './components/NotificationManager';
import Scoreboard from './components/Scoreboard';

function App({ notifications = true }: { notifications?: boolean }) {
  return (
    <>
      {notifications && <NotificationManager />}
      <HeaderMenu />
      <main className="game-layout">
        <div className="game-main">
          <RoundArea />
          <MyHand />
        </div>
        <Scoreboard />
      </main>
    </>
  )
}

export default App
