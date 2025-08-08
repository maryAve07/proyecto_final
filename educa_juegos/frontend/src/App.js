import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Game1 from './games/Game1_PalabraEscondida';
import Game2 from './games/Game2_OracionCompleta';
import Game3 from './games/Game3_AdivinaPalabra';
import Game4 from './games/Game4_OrdenaHistoria';
import Game5 from './games/Game5_QuePalabraFalta';
import Game6 from './games/Game6_RimasDivertidas';
import Game7 from './games/Game7_EscribeLoQueVes';
import Game8 from './games/Game8_PalabrasRevueltas';
import Game9 from './games/Game9_VerdaderoFalso';
import Game10 from './games/Game10_SilabaCorrecta';
import Game11 from './games/Game11_EligeImagenCorrecta';
import Game12 from './games/Game12_DictadoInteractivo';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/juego1" element={<Game1 />} />
        <Route path="/juego2" element={<Game2 />} />
        <Route path="/juego3" element={<Game3 />} />
        <Route path="/juego4" element={<Game4 />} />
        <Route path="/juego5" element={<Game5 />} />
        <Route path="/juego6" element={<Game6 />} />
        <Route path="/juego7" element={<Game7 />} />
        <Route path="/juego8" element={<Game8 />} />
        <Route path="/juego9" element={<Game9 />} />
        <Route path="/juego10" element={<Game10 />} />
        <Route path="/juego11" element={<Game11 />} />
        <Route path="/juego12" element={<Game12 />} />
      </Routes>
    </Router>
  );
}
