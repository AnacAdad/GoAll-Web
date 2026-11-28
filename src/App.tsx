import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Home } from "./pages/Home";
import { Auth } from "./pages/Auth";
import { AddPlace } from "./pages/AddPlace";
import { About } from "./pages/About";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { PlaceDetails } from "./pages/PlaceDetails";
import { MyPlaces } from "./pages/MyPlaces";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/sobre" element={<About />} />
        <Route
          path="/novo"
          element={
            <ProtectedRoute>
              <AddPlace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/meus-estabelecimentos"
          element={
            <ProtectedRoute>
              <MyPlaces />
            </ProtectedRoute>
          }
        />
        <Route
          path="/estabelecimentos/:id/editar"
          element={
            <ProtectedRoute>
              <AddPlace />
            </ProtectedRoute>
          }
        />
        <Route path="/local/:id" element={<PlaceDetails />} />
        <Route
          path="*"
          element={
            <main id="conteudo" className="p-8">
              <h1>Página não encontrada</h1>
              <a href="/">Voltar à consulta</a>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
