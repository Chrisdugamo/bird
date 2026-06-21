import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import RiderApp from "./pages/RiderApp";
import DriverApp from "./pages/DriverApp";
import DriverSubscribe from "./pages/DriverSubscribe";
import Auth from "./pages/Auth";
import Trips from "./pages/Trips";
import Places from "./pages/Places";
import RequireAuth from "./components/RequireAuth";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth />} />
      <Route path="/app" element={<RequireAuth><RiderApp /></RequireAuth>} />
      <Route path="/conductor" element={<RequireAuth><DriverApp /></RequireAuth>} />
      <Route path="/conductor/suscripcion" element={<RequireAuth><DriverSubscribe /></RequireAuth>} />
      <Route path="/viajes" element={<RequireAuth><Trips /></RequireAuth>} />
      <Route path="/lugares" element={<RequireAuth><Places /></RequireAuth>} />
    </Routes>
  );
}
