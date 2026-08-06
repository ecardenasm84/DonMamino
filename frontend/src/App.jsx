import { Navigate, Route, Routes } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Perfil from "./pages/Perfil";
import Productos from "./pages/Productos";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import Carrito from "./pages/Carrito";
import MisPedidos from "./pages/MisPedidos";
import PersonalizarPastel from "./pages/PersonalizarPastel";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Register />} />

      <Route path="/perfil" element={<Perfil />} />
      <Route path="/productos" element={<Productos />} />
      <Route path="/carrito" element={<Carrito />} />
      <Route path="/mis-pedidos" element={<MisPedidos />} />
      <Route path="/personalizar" element={<PersonalizarPastel />} />

      <Route path="/admin" element={<AdminDashboard />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;