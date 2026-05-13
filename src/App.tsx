import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { MenuPage } from "./pages/MenuPage";
import { GamePage } from "./pages/GamePage";
import { StatsPage } from "./pages/StatsPage";
import { CollectionPage } from "./pages/CollectionPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MenuPage />} />
        <Route path="/game" element={<GamePage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="/collection" element={<CollectionPage />} />
      </Routes>
    </Router>
  );
}
