
import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div>
      <h1>Mini Juegos Educativos</h1>
      <ul>
        <li><Link to="/juego1">Juego 1: Palabra Escondida</Link></li>
        <li><Link to="/juego2">Juego 2: Completa la Oración</Link></li>
        <li><Link to="/juego3">Juego 3: Adivina la Palabra</Link></li>
        <li><Link to="/juego4">Juego 4: Ordena la Historia</Link></li>
        <li><Link to="/juego5">Juego 5: ¿Qué palabra falta?</Link></li>
        <li><Link to="/juego6">Juego 6: Rima Divertidas</Link></li>
        <li><Link to="/juego7">Juego 7: Escribe Lo Que Ves</Link></li>
        <li><Link to="/juego8">Juego 8: Palabras Revueltas</Link></li>
        <li><Link to="/juego9">Juego 9: Verdadero o Falso</Link></li>
        <li><Link to="/juego10">Juego 10: Silaba Correcta</Link></li>
        <li><Link to="/juego11">Juego 11: Elige La Imagen Correcta</Link></li>
         <li><Link to="/juego12">Juego 12: Dictado Interactivo</Link></li>
      </ul>
    </div>
  );
}
