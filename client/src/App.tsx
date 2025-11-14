import "@fontsource/inter";
import { BananaGame } from "./components/BananaGame";
import { WalletProvider } from "./components/WalletProvider";

function App() {
  return (
    <WalletProvider>
      <BananaGame />
    </WalletProvider>
  );
}

export default App;
