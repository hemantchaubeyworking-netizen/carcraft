import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";

function Vehicles() {
  return <h1>VEHICLES</h1>;
}

function Services() {
  return <h1>SERVICES</h1>;
}

function Login() {
  return <h1>LOGIN</h1>;
}

function DealerDashboard() {
  return <h1>DEALER DASHBOARD</h1>;
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/vehicles" element={<Vehicles />} />
        <Route path="/services" element={<Services />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dealer" element={<DealerDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;